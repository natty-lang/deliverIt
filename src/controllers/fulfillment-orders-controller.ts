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
import { GET_FULFILLMENT_ORDER_DETAILS } from '../services/shopify/graphql/queries.js';
import type { Session } from '../session.js';
import type {
	CreateDeliveryRequest,
	CreateDeliveryResponse,
} from '../types/couriers/index.js';
import type {
	FulfillmentDetailsQuery,
	FulfillmentOrderShowQuery,
	FulfillmentOrderShowQueryVariables,
	FulfillmentOrdersByOrderIdQuery,
} from '../types/generated/admin/admin.generated.js';
import type { OrderShipmentMetafieldValue } from '../types/orders.types.js';
import type { SendSingleOrderBody } from '../types/send-orders-router.types.js';
import { FulfillmentOrderStatus } from '../types/shopify.graphql.types.js';
import type {
	FulfillmentOrderCancellation,
	FulfillmentOrderMoved,
	OrderEdit,
} from '../types/shopify.rest.types.js';
import {
	config,
	getHFDLocationTokenAndClientId,
	gidToRestId,
} from '../utils/index.js';
import { getSettingsByDomainAndCourier } from './app-controller.js';
import {
	getHFDFulfillmentService,
	requestToFulfill3PLFulfillmentOrder,
} from './fulfillment-service-controller.js';
import * as fulfillmentController from './fulfillments-controller.js';
import * as ordersController from './orders-controller.js';

export async function cancelFulfillmentOrder(
	session: Session,
	fulfillmentOrder:
		| FulfillmentOrderCancellation['fulfillment_order']
		| FulfillmentOrderMoved['original_fulfillment_order']
) {
	let orderId: string | undefined = undefined;
	try {
		const settings = await getSettingsByDomainAndCourier(session.shop);
		const fulfillmentOrderInput: FulfillmentOrderShowQueryVariables = {
			id: fulfillmentOrder.id,
			tokenNamespace: HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_TOKEN.namespace,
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
		const graphqlFulfillmentOrder = await graphql<FulfillmentOrderShowQuery>(
			session,
			GET_FULFILLMENT_ORDER_DETAILS,
			fulfillmentOrderInput
		);
		orderId = graphqlFulfillmentOrder?.order?.id;
		const shipmentData = JSON.parse(
			graphqlFulfillmentOrder?.order?.shipmentData?.value ?? '[]'
		) as OrderShipmentMetafieldValue;
		const deliveryData = getFulfillmentOrderDelivery(
			shipmentData,
			gidToRestId(fulfillmentOrder.id)
		);
		if (!deliveryData || !deliveryData.trackingNumber) {
			const responseMessage = 'Fulfillment order has no tracking number';
			dd({
				message: responseMessage,
				status: 'error',
			});
			return { success: false, message: responseMessage };
		}
		const { token } = getHFDLocationTokenAndClientId(
			graphqlFulfillmentOrder.assignedLocation?.location,
			settings?.expressDeliveryName,
			graphqlFulfillmentOrder.order.shippingLines?.nodes[0]?.title
		);

		const hfd = new HFD();
		await hfd.cancelDelivery({
			trackingNumber: deliveryData.trackingNumber,
			token,
		});
		return { success: true, message: 'Fulfillment order was cancelled' };
	} catch (e) {
		const errorMessage =
			e instanceof Error ? e.message : 'Error in cancel delivery';
		if (orderId) {
			await ordersController.addTag(session, orderId, [
				`HFD cancel error: ${errorMessage.replace('HFD API Error:', '')}`,
			]);
		}
		dd({
			message: errorMessage,
			status: 'error',
		});
	}
}

export type GraphqlOrder =
	| NonNullable<FulfillmentOrdersByOrderIdQuery['result']>
	| NonNullable<FulfillmentOrderShowQuery['result']>['order']
	| NonNullable<FulfillmentDetailsQuery['result']>['order'];

export type GraphqlFulfillmentOrder =
	| NonNullable<
			FulfillmentOrdersByOrderIdQuery['result']
	  >['fulfillmentOrders']['nodes'][number]
	| NonNullable<FulfillmentOrderShowQuery['result']>
	| NonNullable<
			FulfillmentDetailsQuery['result']
	  >['fulfillmentOrders']['nodes'][number];

export async function sendFulfillmentOrderToDeliveryCompany(
	session: Session,
	company: (typeof COURIERS)[keyof typeof COURIERS],
	shipmentData: SendSingleOrderBody
) {
	if (company !== COURIERS.HFD) {
		throw new HttpException('Not Implemented', HTTP_CODES.BAD_REQUEST);
	}
	const response = await passOrderToHfd(session, shipmentData);
	return response;
}

export async function passOrderToHfd(
	session: Session,
	{ shipmentData, shouldFulfill }: SendSingleOrderBody
) {
	const graphqlFulfillmentOrderInput: FulfillmentOrderShowQueryVariables = {
		id: shipmentData.fulfillmentOrderId,
		tokenNamespace: HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_TOKEN.namespace,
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
	const graphqlFulfillmentOrder = await graphql<FulfillmentOrderShowQuery>(
		session,
		GET_FULFILLMENT_ORDER_DETAILS,
		graphqlFulfillmentOrderInput
	);
	return sendToHfd(
		session,
		{
			graphqlOrder: graphqlFulfillmentOrder.order,
			fulfillmentOrder: graphqlFulfillmentOrder,
			deliveryData: shipmentData,
		},
		shouldFulfill
	);
}
export async function sendToHfd(
	session: Session,
	{
		fulfillmentOrder,
		graphqlOrder,
		deliveryData,
	}: {
		fulfillmentOrder: GraphqlFulfillmentOrder;
		graphqlOrder: GraphqlOrder;
		deliveryData?: CreateDeliveryRequest;
	},
	shouldFulfill: boolean
): Promise<{
	success: boolean;
	message: Capitalize<string>;
	data?: CreateDeliveryResponse;
}> {
	const shipmentData = JSON.parse(
		graphqlOrder.shipmentData?.value ?? '[]'
	) as OrderShipmentMetafieldValue;
	const fulfillmentOrderRestId = gidToRestId(fulfillmentOrder.id);
	const location = fulfillmentOrder.assignedLocation?.location;
	const wasOrderSent = getFulfillmentOrderDelivery(
		shipmentData,
		fulfillmentOrderRestId
	);
	if (wasOrderSent && !deliveryData) {
		dd({
			message: `Shipment was already sent for fulfillment order ${fulfillmentOrderRestId}`,
		});
		return { success: false, message: 'Shipment was already sent' };
	}
	if (
		wasOrderSent &&
		shouldFulfill &&
		deliveryData &&
		fulfillmentOrder.status === FulfillmentOrderStatus.Open
	) {
		await fulfillmentController.create(
			session,
			{
				company: COURIERS.HFD.toUpperCase(),
				fulfillmentOrderId: fulfillmentOrder.id,
				trackingNumber: String(wasOrderSent.trackingNumber),
				trackingUrl: `${config('hfdTrackingBaseUrl')}/$${wasOrderSent.trackingNumber}`,
			},
			fulfillmentOrder.requestStatus
		);
		return {
			success: true,
			message: 'Order was fulfilled',
		};
	}
	if (wasOrderSent) {
		return {
			success: false,
			message: 'Shipment was already sent',
		};
	}
	const hfd = new HFD();
	const createDeliveryInput =
		deliveryData ?? hfd.setDeliveryInput(graphqlOrder, fulfillmentOrder);
	const delivery = await hfd.createDelivery(session, createDeliveryInput);
	shipmentData.push({
		fulfillmentOrderId: fulfillmentOrderRestId,
		shippingNumber: String(delivery.shippingNumber),
		trackingNumber: String(delivery.trackingNumber),
		locationId: location?.legacyResourceId,
	});
	await ordersController.updateShipmentMetafield(
		session,
		{ orderId: graphqlOrder.id, shipmentData },
		HFD_ORDER_METAFIELD
	);
	await ordersController.addTag(session, graphqlOrder.id, [
		`${COURIERS.HFD}-${delivery.shippingNumber}`,
	]);
	if (!shouldFulfill) {
		return {
			success: true,
			message: 'Shipment was successfully sent',
			data: delivery,
		};
	}
	await fulfillmentController.create(
		session,
		{
			company: COURIERS.HFD.toUpperCase(),
			fulfillmentOrderId: fulfillmentOrder.id,
			trackingNumber: String(delivery.trackingNumber),
			trackingUrl: delivery.trackingUrl,
		},
		fulfillmentOrder.requestStatus
	);
	return {
		success: true,
		message: 'Shipment was successfully sent and order was fulfilled',
	};
}

export function getFulfillmentOrderDelivery(
	shipmentData: OrderShipmentMetafieldValue,
	fulfillmentOrderId: string | number
) {
	return (
		shipmentData.length &&
		shipmentData?.find(
			(shipment) =>
				Number(shipment.fulfillmentOrderId) === Number(fulfillmentOrderId)
		)
	);
}

export function getUpdatedFulfillmentOrders(
	shipmentData: OrderShipmentMetafieldValue,
	fulfillmentOrders: GraphqlFulfillmentOrder[],
	editedOrder: OrderEdit['order_edit']
): GraphqlFulfillmentOrder[] {
	// If shipping lines were modified, we need to update all fulfillment orders
	if (
		editedOrder.shipping_lines.additions.length > 0 ||
		editedOrder.shipping_lines.removals.length > 0
	) {
		return fulfillmentOrders;
	}
	const modifiedLineItemIds = [
		...editedOrder.line_items.additions.map((item) => item.id),
		...editedOrder.line_items.removals.map((item) => item.id),
	];

	// Filter and map fulfillment orders that:
	// 1. Have an ID present in shipment data
	// 2. Contain line items that were modified
	return fulfillmentOrders.flatMap((fulfillmentOrder) => {
		const hasShipmentData = shipmentData.some(
			(shipment) =>
				Number(shipment.fulfillmentOrderId) === gidToRestId(fulfillmentOrder.id)
		);
		if (!hasShipmentData) {
			return [];
		}
		const hasModifiedLineItems = fulfillmentOrder.lineItems?.nodes?.some(
			(lineItem) =>
				modifiedLineItemIds.includes(gidToRestId(lineItem.lineItem.id))
		);

		return hasModifiedLineItems ? [fulfillmentOrder] : [];
	});
}

export async function handleMovedFulfillmentOrder(
	session: Session,
	fulfillmentOrder: FulfillmentOrderMoved
) {
	const fulfillmentService = await getHFDFulfillmentService(session);
	if (!fulfillmentService) {
		dd({
			message: 'Fulfillment service was not found',
		});
		return;
	}
	const locationId = fulfillmentService.location.id;
	if (
		locationId !== fulfillmentOrder.source_location.id &&
		locationId !== fulfillmentOrder.destination_location_id
	) {
		dd({
			message: 'Fulfillment order is not related to the fulfillment service',
		});
		return;
	}

	if (fulfillmentOrder.source_location.id === locationId) {
		await cancelFulfillmentOrder(
			session,
			fulfillmentOrder.original_fulfillment_order
		);
	}

	if (fulfillmentOrder.destination_location_id === locationId) {
		await requestToFulfill3PLFulfillmentOrder(
			session.shop,
			fulfillmentOrder.moved_fulfillment_order.id
		);
	}
}
