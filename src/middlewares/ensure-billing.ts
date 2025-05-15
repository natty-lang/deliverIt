import type { NextFunction, Request, Response } from 'express';
import { getOfflineSessionFromStorage } from '../session.js';
import shopify from '../shopify.js';
import { config } from '../utils/config.js';

export async function ensureBilling(
	req: Request,
	res: Response,
	next: NextFunction
) {
	const session = await getOfflineSessionFromStorage(req.query.shop as string);
	const { hasActivePayment } = (await shopify.api.billing.check({
		session,
		plans: undefined as unknown as string,
	})) as unknown as { hasActivePayment: boolean };
	// eslint-disable-next-line no-magic-numbers
	const [shopDomain] = session.shop.split('.myshopify.com');
	if (!hasActivePayment) {
		return shopify.redirectOutOfApp({
			req: req,
			res,
			redirectUri: `https://admin.shopify.com/store/${shopDomain}/charges/${config('appHandle')}/pricing_plans`,
			shop: session.shop,
		});
	}
	next();
}
