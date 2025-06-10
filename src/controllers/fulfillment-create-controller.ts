import {
	HFD_LOCATION_METAFIELDS_DEFINITIONS,
	HFD_ORDER_METAFIELD,
} from '../constants.js';
import { dd } from '../datadog.js';
import {
	GET_FULFILLMENT_DETAILS,
	graphql,
} from '../services/shopify/graphql/index.js';
import type { Session } from '../session.js';
import type {
	FulfillmentDetailsQuery,
	FulfillmentDetailsQueryVariables,
} from '../types/generated/admin/admin.generated.js';
import { sendToHfd } from './fulfillment-orders-controller.js';

export async function getFulfillmentOrderData(
	session: Session,
	fulfillmentId: string
) {
	const graphqlFulfillmentInput: FulfillmentDetailsQueryVariables = {
		id: fulfillmentId,
		tokenNamespace: HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_TOKEN.namespace,
		tokenKey: HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_TOKEN.key,
		clientIdNamespace:
			HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_CLIENT_ID.namespace,
		clientIdKey: HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_CLIENT_ID.key,
		orderMetafieldKey: HFD_ORDER_METAFIELD.KEY,
	};

	const graphqlFulfillment = await graphql<FulfillmentDetailsQuery>(
		session,
		GET_FULFILLMENT_DETAILS,
		graphqlFulfillmentInput
	);

	const { location, fulfillmentOrders } = graphqlFulfillment;

	if (!location?.clientId?.value.trim() && !location?.token?.value.trim()) {
		return;
	}
	if (fulfillmentOrders.nodes.length !== 1) {
		dd({
			message: `Expected exactly 1 fulfillmentOrder in HFD but found ${fulfillmentOrders.nodes.length}`,
			status: 'error',
		});
		return;
	}
	// This webhook only supports a single fulfillment order.
	const fulfillmentOrder = fulfillmentOrders.nodes[0];

	return sendToHfd(
		session,
		{
			fulfillmentOrder,
			graphqlOrder: {
				id: graphqlFulfillment.id,
				shipmentData: graphqlFulfillment.order.shipmentData,
				shippingLines: graphqlFulfillment.order.shippingLines,
				fulfillmentOrders: graphqlFulfillment.fulfillmentOrders,
			},
		},
		false
	);
}
