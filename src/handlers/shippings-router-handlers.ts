import { HFD_METAFIELD, HTTP_CODES } from '../constants.js';
import { HFD } from '../services/courier/HFD.js';
import { graphql } from '../services/shopify/graphql/graphql.js';
import { GET_FULFILLMENT_ORDER_DETAILS } from '../services/shopify/graphql/queries.js';
import {
	getOfflineSessionFromStorage,
	getSessionFromStorage,
} from '../session.js';
import type {
	FulfillmentOrderShowQuery,
	FulfillmentOrderShowQueryVariables,
} from '../types/generated/admin/admin.generated.js';
import type { BoaRouteRequest } from '../types/index.js';
import type { BoaRouteResponse } from '../types/index.js';
import type {
	GetHFDShippingLabelParams,
	GetHFDShippingLabelQuery,
} from '../types/shippings-router.types.js';
import { restIdToGid } from '../utils/rest-id-to-gid.js';

export async function getHFDShippingLabel(
	req: BoaRouteRequest<
		unknown,
		GetHFDShippingLabelParams,
		GetHFDShippingLabelQuery
	>,
	res: BoaRouteResponse<Buffer>
) {
	// FIX THE REDIRECT
	const session = await getOfflineSessionFromStorage(req.query.shop);
	const { shippingNumber, fulfillmentOrderId } = req.params;
	const fulfillmentOrderInput: FulfillmentOrderShowQueryVariables = {
		id: restIdToGid(fulfillmentOrderId, 'FulfillmentOrder'),
		tokenNamespace: HFD_METAFIELD.TOKEN_NAMESPACE,
		tokenKey: HFD_METAFIELD.TOKEN_KEY,
		clientIdNamespace: HFD_METAFIELD.CLIENT_ID_NAMESPACE,
		clientIdKey: HFD_METAFIELD.CLIENT_ID_KEY,
	};
	const fulfillmentOrder = await graphql<FulfillmentOrderShowQuery>(
		session,
		GET_FULFILLMENT_ORDER_DETAILS,
		fulfillmentOrderInput
	);
	const token = fulfillmentOrder.assignedLocation?.location?.token?.value;
	if (!token) {
		res.status(HTTP_CODES.SUCCESS).send(Buffer.from('No token'));
		return;
	}
	const hfd = new HFD();
	const response = await hfd.getShippingLabel({ shippingNumber, token });

	res.status(HTTP_CODES.SUCCESS).send(response);
}
