import {
	HFD_LOCATION_METAFIELDS_DEFINITIONS,
	HTTP_CODES,
} from '../constants.js';
import { HFD } from '../services/courier/HFD.js';
import { graphql } from '../services/shopify/graphql/graphql.js';
import { GET_FULFILLMENT_ORDER_DETAILS } from '../services/shopify/graphql/queries.js';
import { getOfflineSessionFromStorage } from '../session.js';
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
		tokenNamespace: HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_TOKEN.namespace,
		tokenKey: HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_TOKEN.key,
		clientIdNamespace:
			HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_CLIENT_ID.namespace,
		clientIdKey: HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_CLIENT_ID.key,
		expressDeliveryToken:
			HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_EXPRESS_TOKEN.key,
		expressDeliveryClientId:
			HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_EXPRESS_CLIENT_ID.key,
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
	res.set('Content-Type', 'application/pdf'); // or whatever type is appropriate
	res.status(HTTP_CODES.SUCCESS).send(response);
}
