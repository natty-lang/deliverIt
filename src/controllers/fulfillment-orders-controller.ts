import {
	COURIERS,
	HFD_METAFIELD,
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
import { FulfillmentOrderStatus } from '../types/generated/admin/admin.types.d.js';
import type { OrderShipmentMetafieldValue } from '../types/orders.types.js';
import type { SendSingleOrderBody } from '../types/send-orders-router.types.js';
import { config } from '../utils/config.js';
import { gidToRestId } from '../utils/gid-to-rest-id.js';
import * as fulfillmentController from './fulfillments-controller.js';
import * as ordersController from './orders-controller.js';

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
		tokenNamespace: HFD_METAFIELD.TOKEN_NAMESPACE,
		tokenKey: HFD_METAFIELD.TOKEN_KEY,
		clientIdNamespace: HFD_METAFIELD.CLIENT_ID_NAMESPACE,
		clientIdKey: HFD_METAFIELD.CLIENT_ID_KEY,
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
	const wasOrderSent = wasFulfillmentOrderSent(
		shipmentData,
		fulfillmentOrderRestId,
		location?.legacyResourceId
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
		await fulfillmentController.create(session, {
			company: COURIERS.HFD.toUpperCase(),
			fulfillmentOrderId: fulfillmentOrder.id,
			trackingNumber: String(wasOrderSent.trackingNumber),
			trackingUrl: `${config('hfdTrackingBaseUrl')}/$${wasOrderSent.trackingNumber}`,
		});
		return {
			success: true,
			message: 'Order was fulfilled',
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
	await fulfillmentController.create(session, {
		company: COURIERS.HFD.toUpperCase(),
		fulfillmentOrderId: fulfillmentOrder.id,
		trackingNumber: String(delivery.trackingNumber),
		trackingUrl: delivery.trackingUrl,
	});
	return {
		success: true,
		message: 'Shipment was successfully sent and order was fulfilled',
	};
}

export function wasFulfillmentOrderSent(
	shipmentData: OrderShipmentMetafieldValue,
	fulfillmentOrderId: string | number,
	locationId: string | number
) {
	return (
		shipmentData.length &&
		shipmentData?.find(
			(shipment) =>
				Number(shipment.fulfillmentOrderId) === Number(fulfillmentOrderId) ||
				Number(shipment.locationId) === Number(locationId)
		)
	);
}
