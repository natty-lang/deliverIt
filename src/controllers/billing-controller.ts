import type { BillingCheckResponseObject } from '@shopify/shopify-api';
import type { Session } from '../session.js';
import shopify from '../shopify.js';

export async function getAppData(session: Session) {
	const appData = (await shopify.api.billing.check({
		session,
		plans: undefined as unknown as string,
	})) as unknown as BillingCheckResponseObject;
	return appData;
}
