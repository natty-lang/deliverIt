import httpContext from 'express-http-context';
import { COURIERS, HTTP_CODES, SUBSCRIPTION_PLANS } from '../constants.js';
import { getAppData } from '../controllers/billing-controller.js';
import { sendOrdersInBulkToDeliveryCompany } from '../controllers/orders-controller.js';
import { getSessionFromStorage } from '../session.js';
import type {
	BoaRouteRequest,
	BoaRouteResponse,
} from '../types/routes.types.js';
import type { SendOrdersBulkBody } from '../types/send-orders-router.types.js';
import { gidToRestId } from '../utils/gid-to-rest-id.js';
import { checkAppSubscription } from '../utils/subscription-check.js';

export async function sendHFDOrdersInBulk(
	req: BoaRouteRequest<SendOrdersBulkBody>,
	res: BoaRouteResponse
) {
	httpContext.set('logKey', 'send-orders-bulk-hfd');
	httpContext.set('subservice', 'send-orders-bulk-hfd');
	const session = await getSessionFromStorage(req, res);
	const hasRequiredSubscription = await checkAppSubscription(
		session,
		SUBSCRIPTION_PLANS.ADVANCED
	);
	if (!hasRequiredSubscription) {
		res.status(HTTP_CODES.UNAUTHORIZED).json({
			success: false,
			message:
				'You need to have an Advanced plan to send orders in bulk to HFD',
		});
		return;
	}
	sendOrdersInBulkToDeliveryCompany(session, COURIERS.HFD, req.body);
	res.status(HTTP_CODES.SUCCESS).json({ success: true });
}
