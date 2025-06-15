import httpContext from 'express-http-context';
import { COURIERS, SUBSCRIPTION_PLANS } from '../constants.js';
import {
	getSettingsByDomainAndCourier,
	isShopFulfilledBased,
} from '../controllers/app-controller.js';
import { getFulfillmentOrderData } from '../controllers/fulfillment-create-controller.js';
import {
	cancelFulfillmentOrder,
	handleMovedFulfillmentOrder,
} from '../controllers/fulfillment-orders-controller.js';
import {
	requestToFulfill3PLFulfillmentOrder,
	send3PLFulfillmentOrder,
	setLocationForFulfillments,
} from '../controllers/fulfillment-service-controller.js';
import * as fulfillmentController from '../controllers/fulfillments-controller.js';
import { handleOrderEdit } from '../controllers/orders-controller.js';
import { dd } from '../datadog.js';
import { getOfflineSessionFromStorage } from '../session.js';
import type {
	AppSubscription,
	Fulfillment,
	FulfillmentOrderCancellation,
	FulfillmentOrderCreated,
	FulfillmentOrderFulfillmentRequested,
	FulfillmentOrderMoved,
	OrderEdit,
} from '../types/shopify.rest.types.js';
import { checkAppSubscription, gidToRestId } from '../utils/index.js';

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
	httpContext.set('logKey', order.order_edit.order_id);
	httpContext.set('subservice', 'order-edited');
	const session = await getOfflineSessionFromStorage(shop);
	const hasRequiredSubscription = await checkAppSubscription(
		session,
		SUBSCRIPTION_PLANS.PREMIUM
	);
	if (!hasRequiredSubscription) {
		return;
	}
	handleOrderEdit(session, order.order_edit);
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

export async function orderRoutingCompleteWebhookHandler(
	fulfillmentOrder: FulfillmentOrderCreated,
	shop: string
) {
	httpContext.set('logKey', gidToRestId(fulfillmentOrder.fulfillment_order.id));
	httpContext.set('subservice', 'fulfillment-order-created');
	const settings = await getSettingsByDomainAndCourier(shop);
	if (settings.automaticMethod !== 'ORDER_CREATED') {
		dd({
			message: 'Automatic method is not set to ORDER_CREATED',
		});
		return;
	}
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
		SUBSCRIPTION_PLANS.PREMIUM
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

export async function fulfillmentOrderMovedWebhookHandler(
	fulfillmentOrder: FulfillmentOrderMoved,
	shop: string
) {
	httpContext.set(
		'logKey',
		gidToRestId(fulfillmentOrder.moved_fulfillment_order.id)
	);
	httpContext.set('subservice', 'fulfillment-order-moved');
	const session = await getOfflineSessionFromStorage(shop);
	const hasRequiredSubscription = await checkAppSubscription(
		session,
		SUBSCRIPTION_PLANS.PREMIUM
	);
	if (!hasRequiredSubscription) {
		return;
	}
	const settings = await getSettingsByDomainAndCourier(shop);
	if (settings.automaticMethod !== 'ORDER_CREATED') {
		dd({
			message: 'Automatic method is not set to ORDER_CREATED',
		});
		return;
	}
	await handleMovedFulfillmentOrder(session, fulfillmentOrder);
}
