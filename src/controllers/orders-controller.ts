import {
	COURIERS,
	HFD_METAFIELD,
	HFD_ORDER_METAFIELD,
	HTTP_CODES,
} from '../constants.js';
import { dd } from '../datadog.js';
import { HttpException } from '../exceptions/http-exception.js';
import { graphql } from '../services/shopify/graphql/graphql.js';
import {
	ADD_TAGS,
	SET_METAFIELD,
} from '../services/shopify/graphql/mutations.js';
import { GET_FULFILLMENT_ORDERS_BY_ORDER_ID } from '../services/shopify/graphql/queries.js';
import type { Session } from '../session.js';
import type {
	AddTagsMutation,
	AddTagsMutationVariables,
	FulfillmentOrdersByOrderIdQuery,
	FulfillmentOrdersByOrderIdQueryVariables,
	MetafieldsSetMutation,
} from '../types/generated/admin/admin.generated.js';
import type { MetafieldsSetInput } from '../types/generated/admin/admin.types.js';
import type { OrderShipmentMetafieldValue } from '../types/orders.types.js';
import type { SendOrdersBulkBody } from '../types/send-orders-router.types.js';
import { gidToRestId } from '../utils/gid-to-rest-id.js';
import * as fulfillmentOrdersController from './fulfillment-orders-controller.js';

export async function sendOrdersInBulkToDeliveryCompany(
	session: Session,
	company: (typeof COURIERS)[keyof typeof COURIERS],
	{ orders, shouldFulfill }: SendOrdersBulkBody
) {
	if (company !== COURIERS.HFD) {
		throw new HttpException('Not Implemented', HTTP_CODES.BAD_REQUEST);
	}
	await sendOrdersToHfd(session, orders, shouldFulfill);
}

export async function sendOrdersToHfd(
	session: Session,
	orders: { id: string }[],
	shouldFulfill: boolean
) {
	const ordersToSend = orders.sort((a, b) => {
		return gidToRestId(a.id) - gidToRestId(b.id);
	});
	for (const order of ordersToSend) {
		try {
			const getFulfillmentOrdersInput: FulfillmentOrdersByOrderIdQueryVariables =
				{
					orderId: order.id,
					tokenNamespace: HFD_METAFIELD.TOKEN_NAMESPACE,
					tokenKey: HFD_METAFIELD.TOKEN_KEY,
					clientIdNamespace: HFD_METAFIELD.CLIENT_ID_NAMESPACE,
					clientIdKey: HFD_METAFIELD.CLIENT_ID_KEY,
					shipmentKey: HFD_ORDER_METAFIELD.KEY,
				};
			const graphqlOrder = await graphql<FulfillmentOrdersByOrderIdQuery>(
				session,
				GET_FULFILLMENT_ORDERS_BY_ORDER_ID,
				getFulfillmentOrdersInput
			);
			if (!graphqlOrder) {
				dd({
					message: `Order ${gidToRestId(order.id)} not found in HFD`,
					status: 'error',
				});
				continue;
			}
			for (const fulfillmentOrder of graphqlOrder.fulfillmentOrders.nodes) {
				await fulfillmentOrdersController.sendToHfd(
					session,
					{ fulfillmentOrder, graphqlOrder },
					shouldFulfill
				);
			}
		} catch (error) {
			dd({
				message:
					error instanceof Error
						? `Send order to HFD error: ${error.message}`
						: 'Send order to HFD error',
				status: 'error',
			});
		}
	}
}

export async function updateShipmentMetafield(
	session: Session,
	{
		orderId,
		shipmentData,
	}: { orderId: string; shipmentData: OrderShipmentMetafieldValue },
	metafieldData: typeof HFD_ORDER_METAFIELD
) {
	const metafieldsSetInput: MetafieldsSetInput = {
		namespace: metafieldData.NAMESPACE,
		key: metafieldData.KEY,
		ownerId: orderId,
		type: 'json',
		value: JSON.stringify(shipmentData),
	};
	return graphql<MetafieldsSetMutation>(
		session,
		SET_METAFIELD,
		metafieldsSetInput
	);
}

export async function addTag(
	session: Session,
	orderId: string,
	tags: string[]
) {
	const tagAddInput: AddTagsMutationVariables = {
		id: orderId,
		tags: tags,
	};
	return graphql<AddTagsMutation>(session, ADD_TAGS, tagAddInput);
}

export async function setMetafield(
	session: Session,
	metafieldData: MetafieldsSetInput
) {
	return graphql<MetafieldsSetMutation>(session, SET_METAFIELD, metafieldData);
}
