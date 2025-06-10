import { COURIERS, HFD_ORDER_METAFIELD } from '../constants.js';
import { dd } from '../datadog.js';
import { HFD } from '../services/courier/HFD.js';
import type { Session } from '../session.js';
import type {
	FulfillmentDetailsQuery,
	FulfillmentOrdersByOrderIdQuery,
} from '../types/generated/admin/admin.generated.js';
import type { OrderShipmentMetafieldValue } from '../types/orders.types.js';
import { gidToRestId } from '../utils/gid-to-rest-id.js';
import * as fulfillmentController from './fulfillments-controller.js';
import * as ordersController from './orders-controller.js';

export type GraphqlOrder =
	| NonNullable<FulfillmentOrdersByOrderIdQuery['result']>
	| NonNullable<FulfillmentDetailsQuery['result']>['order'];

export type GraphqlFulfillmentOrder =
	| NonNullable<
			FulfillmentOrdersByOrderIdQuery['result']
	  >['fulfillmentOrders']['nodes'][number]
	| NonNullable<
			FulfillmentDetailsQuery['result']
	  >['fulfillmentOrders']['nodes'][number];

export async function sendToHfd(
	session: Session,
	{
		fulfillmentOrder,
		graphqlOrder,
	}: {
		fulfillmentOrder: GraphqlFulfillmentOrder;
		graphqlOrder: GraphqlOrder;
	},
	shouldFulfill: boolean //false
) {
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
	if (wasOrderSent) {
		dd({
			message: `Shipment was already sent for fulfillment order ${fulfillmentOrderRestId}`,
		});
		return;
	}

	if (!location?.token?.value || !location?.clientId?.value) {
		dd({
			message: `Location token is not set for fulfillment order ${fulfillmentOrderRestId} for HFD`,
		});
		return;
	}

	const hfd = new HFD();
	const createDeliveryInput = hfd.setDeliveryInput(
		graphqlOrder,
		fulfillmentOrder
	);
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
		return delivery;
	}
	await fulfillmentController.create(session, {
		company: COURIERS.HFD.toUpperCase(),
		fulfillmentOrderId: fulfillmentOrder.id,
		trackingNumber: String(delivery.trackingNumber),
		trackingUrl: delivery.trackingUrl,
	});
}

export function wasFulfillmentOrderSent(
	shipmentData: OrderShipmentMetafieldValue,
	fulfillmentOrderId: string | number,
	locationId: string | number
) {
	return (
		shipmentData.length &&
		shipmentData?.some(
			(shipment) =>
				Number(shipment.fulfillmentOrderId) === Number(fulfillmentOrderId) ||
				Number(shipment.locationId) === Number(locationId)
		)
	);
}
