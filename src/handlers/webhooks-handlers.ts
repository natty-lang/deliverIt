import httpContext from 'express-http-context';
import { COURIERS, SUBSCRIPTION_PLANS } from '../constants.js';
import { isShopFulfilledBased } from '../controllers/app-controller.js';
import { getFulfillmentOrderData } from '../controllers/fulfillment-create-controller.js';
import { cancelFulfillmentOrder } from '../controllers/fulfillment-orders-controller.js';
import {
	requestToFulfill3PLFulfillmentOrder,
	send3PLFulfillmentOrder,
	setLocationForFulfillments,
} from '../controllers/fulfillment-service-controller.js';
import * as fulfillmentController from '../controllers/fulfillments-controller.js';
import { handleOrderEdit } from '../controllers/orders-controller.js';
import { getOfflineSessionFromStorage } from '../session.js';
import type {
	AppSubscription,
	Fulfillment,
	FulfillmentOrderCancellation,
	FulfillmentOrderCreated,
	FulfillmentOrderFulfillmentRequested,
	OrderEdit,
} from '../types/shopify.rest.types.js';
import { gidToRestId } from '../utils/gid-to-rest-id.js';
import { checkAppSubscription } from '../utils/subscription-check.js';

export async function appSubscriptionsUpdateWebhookHandler(
	subscription: AppSubscription,
	shop: string
) {
	httpContext.set('logKey', subscription.name);
	httpContext.set('subservice', 'subscription-updated');
	const session = await getOfflineSessionFromStorage(shop);
	await setLocationForFulfillments(
		session,
		subscription.name === SUBSCRIPTION_PLANS.PREMIUM
	);
}

export async function orderEditWebhookHandler(order: OrderEdit, shop: string) {
	httpContext.set('logKey', order.id);
	httpContext.set('subservice', 'order-edited');
	const session = await getOfflineSessionFromStorage(shop);
	const hasRequiredSubscription = await checkAppSubscription(
		session,
		SUBSCRIPTION_PLANS.PREMIUM
	);
	if (!hasRequiredSubscription) {
		return;
	}
	handleOrderEdit(session, order);
}

export async function cancelFulfillmentOrderWebhookHandler(
	fulfillmentOrders: FulfillmentOrderCancellation,
	shop: string
) {
	httpContext.set(
		'logKey',
		gidToRestId(fulfillmentOrders.fulfillment_order.id)
	);
	httpContext.set('subservice', 'cancel-fulfillment-order');
	const session = await getOfflineSessionFromStorage(shop);
	const hasRequiredSubscription = await checkAppSubscription(
		session,
		SUBSCRIPTION_PLANS.PREMIUM
	);
	if (!hasRequiredSubscription) {
		return;
	}
	cancelFulfillmentOrder(session, fulfillmentOrders.fulfillment_order);
}

export async function fulfillmentOrderRoutingCompleteWebhookHandler(
	fulfillmentOrder: FulfillmentOrderCreated,
	shop: string
) {
	httpContext.set('logKey', gidToRestId(fulfillmentOrder.fulfillment_order.id));
	httpContext.set('subservice', 'fulfillment-order-created');
	await requestToFulfill3PLFulfillmentOrder(
		shop,
		fulfillmentOrder.fulfillment_order.id
	);
}

export async function fulfillmentOrderFulfillmentRequested(
	fulfillmentOrder: FulfillmentOrderFulfillmentRequested,
	shop: string
) {
	httpContext.set(
		'logKey',
		gidToRestId(fulfillmentOrder.submitted_fulfillment_order.id)
	);
	httpContext.set('subservice', 'fulfillment-order-fulfillment-requested');
	await send3PLFulfillmentOrder(
		shop,
		fulfillmentOrder.submitted_fulfillment_order.id
	);
}

export async function fulfillmentsCreateWebhookHandler(
	body: Fulfillment,
	shop: string
) {
	const session = await getOfflineSessionFromStorage(shop);
	const hasRequiredSubscription = await checkAppSubscription(
		session,
		SUBSCRIPTION_PLANS.ADVANCED
	);

	const isFulfilledBased = await isShopFulfilledBased(shop);

	if (!hasRequiredSubscription || !isFulfilledBased) {
		return;
	}

	const deliveryData = await getFulfillmentOrderData(
		session,
		body.admin_graphql_api_id
	);
	if (!deliveryData?.data) {
		return;
	}
	await fulfillmentController.updateTrackingInfo(
		session,
		{
			fulfillmentId: body.admin_graphql_api_id,
			company: COURIERS.HFD,
		},
		deliveryData.data
	);
}
