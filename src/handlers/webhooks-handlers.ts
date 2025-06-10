import { COURIERS, SUBSCRIPTION_PLANS } from '../constants.js';
import { isShopFulfilledBased } from '../controllers/app-controller.js';
import { getFulfillmentOrderData } from '../controllers/fulfillment-create-controller.js';
import * as fulfillmentController from '../controllers/fulfillments-controller.js';
import { getOfflineSessionFromStorage } from '../session.js';
import type { Fulfillment, Order } from '../types/shopify.rest.types.js';
import { checkAppSubscription } from '../utils/index.js';

export async function ordersCreateWebhookHandler(body: Order) {
	console.log(body);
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
