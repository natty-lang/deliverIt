import type { SUBSCRIPTION_PLANS } from '../constants.js';
import { getAppBillingData } from '../controllers/billing-controller.js';
import type { Session } from '../session.js';

export async function checkAppSubscription(
	session: Session,
	requiredSubscription: (typeof SUBSCRIPTION_PLANS)[keyof typeof SUBSCRIPTION_PLANS]
) {
	return true;
	// const subscription = await getAppBillingData(session);
	// return subscription.appSubscriptions?.some(
	// 	(s) => s.name === requiredSubscription
	// );
}
