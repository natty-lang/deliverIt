import {
	COURIERS,
	HFD_LOCATION_METAFIELDS_DEFINITIONS,
	HFD_ORDER_METAFIELD,
	HTTP_CODES,
} from '../constants.js';
import { dd } from '../datadog.js';
import { HttpException } from '../exceptions/http-exception.js';
import { HFD } from '../services/courier/HFD.js';
import { graphql } from '../services/shopify/graphql/graphql.js';
import {
	ADD_TAGS,
	SET_METAFIELD,
} from '../services/shopify/graphql/mutations.js';
import {
	GET_3PL_FULFILLMENT_ORDERS_BY_ORDER_ID_AND_QUERY,
	GET_FULFILLMENT_ORDERS_BY_ORDER_ID,
} from '../services/shopify/graphql/queries.js';
import type { Session } from '../session.js';
import type {
	AddTagsMutation,
	AddTagsMutationVariables,
	FulfillmentOrdersByOrderIdAndLocationQuery,
	FulfillmentOrdersByOrderIdAndLocationQueryVariables,
	FulfillmentOrdersByOrderIdQuery,
	FulfillmentOrdersByOrderIdQueryVariables,
	MetafieldsSetMutation,
	MetafieldsSetMutationVariables,
} from '../types/generated/admin/admin.generated.js';
import type { MetafieldsSetInput } from '../types/generated/admin/admin.types.js';
import type { OrderShipmentMetafieldValue } from '../types/orders.types.js';
import type { SendOrdersBulkBody } from '../types/send-orders-router.types.js';
import type { OrderEdit } from '../types/shopify.rest.types.js';
import {
	getHFDLocationTokenAndClientId,
	gidToRestId,
	restIdToGid,
} from '../utils/index.js';
import { getSettingsByDomainAndCourier } from './app-controller.js';
import * as fulfillmentOrdersController from './fulfillment-orders-controller.js';
import {
	getHFDFulfillmentService,
	requestToFulfill3PLFulfillmentOrder,
} from './fulfillment-service-controller.js';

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
					tokenNamespace:
						HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_TOKEN.namespace,
					tokenKey: HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_TOKEN.key,
					clientIdNamespace:
						HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_CLIENT_ID.namespace,
					clientIdKey: HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_CLIENT_ID.key,
					shipmentKey: HFD_ORDER_METAFIELD.KEY,
					expressDeliveryToken:
						HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_EXPRESS_TOKEN.key,
					expressDeliveryClientId:
						HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_EXPRESS_CLIENT_ID.key,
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

export async function handleOrderEdit(
	session: Session,
	order: OrderEdit['order_edit']
) {
	const shouldUpdateShipment = shouldUpdateShipmentOrder(order);
	if (!shouldUpdateShipment) {
		dd({
			message: `Order ${order.order_id} has no changes in line items or shipping lines`,
		});
		return;
	}
	const orderInput: FulfillmentOrdersByOrderIdQueryVariables = {
		orderId: restIdToGid(order.order_id, 'Order'),
		tokenNamespace: HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_TOKEN.namespace,
		tokenKey: HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_TOKEN.key,
		shipmentKey: HFD_ORDER_METAFIELD.KEY,
		clientIdNamespace:
			HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_CLIENT_ID.namespace,
		clientIdKey: HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_CLIENT_ID.key,
		expressDeliveryToken:
			HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_EXPRESS_TOKEN.key,
		expressDeliveryClientId:
			HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_EXPRESS_CLIENT_ID.key,
	};
	const graphqlOrder = await graphql<FulfillmentOrdersByOrderIdQuery>(
		session,
		GET_FULFILLMENT_ORDERS_BY_ORDER_ID,
		orderInput
	);
	const deliveryData = JSON.parse(
		graphqlOrder?.shipmentData?.value ?? '[]'
	) as OrderShipmentMetafieldValue;
	if (deliveryData.length === 0) {
		dd({
			message: `Order ${order.order_id} was not sent to delivery company`,
		});
		return;
	}
	const relevantFulfillmentOrders: NonNullable<
		FulfillmentOrdersByOrderIdQuery['result']
	>['fulfillmentOrders']['nodes'] =
		fulfillmentOrdersController.getUpdatedFulfillmentOrders(
			deliveryData,
			graphqlOrder.fulfillmentOrders.nodes,
			order
		);
	if (!relevantFulfillmentOrders.length) {
		dd({
			message: `Order ${order.order_id} has no changes in line items or shipping lines`,
		});
		return;
	}
	const settings = await getSettingsByDomainAndCourier(
		session.shop,
		COURIERS.HFD
	);
	for (const fulfillmentOrder of relevantFulfillmentOrders) {
		try {
			const hfd = new HFD();
			const fulfillmentOrderDeliveryData = deliveryData.find(
				(delivery) =>
					Number(delivery.fulfillmentOrderId) ===
					gidToRestId(fulfillmentOrder.id)
			);
			const createDeliveryInput = hfd.setDeliveryInput(
				graphqlOrder,
				fulfillmentOrder
			);
			const { token } = getHFDLocationTokenAndClientId(
				fulfillmentOrder.assignedLocation?.location,
				settings?.expressDeliveryName,
				graphqlOrder.shippingLines?.nodes[0]?.title
			);
			const delivery = await hfd.updateDelivery(session, {
				token: token,
				...createDeliveryInput,
				trackingNumber: fulfillmentOrderDeliveryData?.trackingNumber ?? '', // '' is added for typescript, all relevantFulfillmentOrders has fulfillmentOrderDeliveryData
			});

			const currentFulfillOrder = deliveryData.find(
				(order) => order.fulfillmentOrderId === gidToRestId(fulfillmentOrder.id)
			);
			if (currentFulfillOrder) {
				currentFulfillOrder.trackingNumber = String(delivery.trackingNumber);
				currentFulfillOrder.shippingNumber = String(delivery.shippingNumber);
			}
			await updateShipmentMetafield(
				session,
				{ orderId: graphqlOrder.id, shipmentData: deliveryData },
				HFD_ORDER_METAFIELD
			);
			await addTag(session, graphqlOrder.id, [
				`${COURIERS.HFD}-${delivery.shippingNumber}`,
			]);
		} catch (error) {
			const errorMessage =
				error instanceof Error ? error.message : 'Error in edit order';
			await addTag(session, graphqlOrder.id, [errorMessage]);
			dd({
				message: `Order ${order.order_id} has error: ${errorMessage}`,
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
	const metafieldsSetInput: MetafieldsSetMutationVariables = {
		metafields: [
			{
				namespace: metafieldData.NAMESPACE,
				key: metafieldData.KEY,
				ownerId: orderId,
				type: 'json',
				value: JSON.stringify(shipmentData),
			},
		],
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

export function shouldUpdateShipmentOrder(order: OrderEdit['order_edit']) {
	return (
		order.line_items.additions.length > 0 ||
		order.line_items.removals.length > 0 ||
		order.shipping_lines.additions.length > 0 ||
		order.shipping_lines.removals.length > 0
	);
}
export async function setMetafield(
	session: Session,
	metafieldData: MetafieldsSetMutationVariables
) {
	return graphql<MetafieldsSetMutation>(session, SET_METAFIELD, metafieldData);
}

export async function requestFulfillmentAndSendToHFD(
	session: Session,
	orderId: string
) {
	const fulfillmentService = await getHFDFulfillmentService(session);
	if (!fulfillmentService) {
		dd({
			message: 'Fulfillment service not found',
			status: 'error',
		});
		return;
	}
	const orderInput: FulfillmentOrdersByOrderIdAndLocationQueryVariables = {
		orderId: orderId,
		query: `assigned_location_id:${fulfillmentService.location.id}`,
	};
	const graphqlOrder =
		await graphql<FulfillmentOrdersByOrderIdAndLocationQuery>(
			session,
			GET_3PL_FULFILLMENT_ORDERS_BY_ORDER_ID_AND_QUERY,
			orderInput
		);
	if (!graphqlOrder?.fulfillmentOrders?.nodes?.length) {
		dd({
			message: 'No 3pl fulfillment orders found',
			status: 'error',
		});
		return;
	}
	for (const fulfillmentOrder of graphqlOrder.fulfillmentOrders.nodes) {
		await requestToFulfill3PLFulfillmentOrder(
			session.shop,
			fulfillmentOrder.id
		);
	}
	await sendOrdersInBulkToDeliveryCompany(session, COURIERS.HFD, {
		orders: [{ id: orderId }],
		shouldFulfill: false,
	});
}
