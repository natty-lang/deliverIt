import type { BillingCheckResponseObject } from '@shopify/shopify-api';
import { dd } from '../datadog.js';
import type { Session } from '../session.js';
import shopify from '../shopify.js';

export async function getAppBillingData(session: Session) {
	const billingData = (await shopify.api.billing.check({
		session,
		plans: undefined as unknown as string,
	})) as unknown as BillingCheckResponseObject;
	dd({
		message: 'App billing data',
		body: billingData,
	});
	return billingData;
}
