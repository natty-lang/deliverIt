import httpContext from 'express-http-context';
import { COURIERS, HTTP_CODES, SUBSCRIPTION_PLANS } from '../constants.js';
import { requestToFulfill3PLFulfillmentOrder } from '../controllers/fulfillment-service-controller.js';
import {
	requestFulfillmentAndSendToHFD,
	sendOrdersInBulkToDeliveryCompany,
} from '../controllers/orders-controller.js';
import {
	getOfflineSessionFromStorage,
	getSessionFromStorage,
} from '../session.js';
import type { SendFlowOrderBody } from '../types/flow-router.types.js';
import type {
	BoaRouteRequest,
	BoaRouteResponse,
} from '../types/routes.types.js';
import { checkAppSubscription } from '../utils/subscription-check.js';

export async function sendHFDFlowSingleOrder(
	req: BoaRouteRequest<SendFlowOrderBody>,
	res: BoaRouteResponse
) {
	httpContext.set('logKey', req.body.properties.order_id);
	httpContext.set('subservice', `flow-send-order-${COURIERS.HFD}`);
	const session = await getOfflineSessionFromStorage(req.body.shopify_domain);
	const hasRequiredSubscription = await checkAppSubscription(
		session,
		SUBSCRIPTION_PLANS.PREMIUM
	);
	if (!hasRequiredSubscription) {
		res.status(HTTP_CODES.UNAUTHORIZED).json({
			success: false,
			message: 'You need to have a Premium plan to send orders in flow',
		});
		return;
	}
	requestFulfillmentAndSendToHFD(session, req.body.properties.order_id);
	res.status(HTTP_CODES.SUCCESS).json({ success: true });
}
