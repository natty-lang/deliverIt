import httpContext from 'express-http-context';
import { COURIERS, HTTP_CODES, SUBSCRIPTION_PLANS } from '../constants.js';
import { getSettingsByDomainAndCourier } from '../controllers/app-controller.js';
import { requestFulfillmentAndSendToHFD } from '../controllers/orders-controller.js';
import { dd } from '../datadog.js';
import { getOfflineSessionFromStorage } from '../session.js';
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
	const settings = await getSettingsByDomainAndCourier(req.body.shopify_domain);
	if (
		settings.automaticMethod !== 'DELAYED' &&
		settings.automaticMethod !== 'MANUAL'
	) {
		dd({
			message: 'Automatic method is not set to DELAYED or MANUAL',
		});
		return;
	}
	requestFulfillmentAndSendToHFD(session, req.body.properties.order_id);
	res.status(HTTP_CODES.SUCCESS).json({ success: true });
}
