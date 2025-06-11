import { $Enums } from '@prisma/client';
import type { NextFunction, Request, Response } from 'express';
import { HFD_LOCATION_METAFIELDS_DEFINITIONS } from '../constants.js';
import { createLocationMetafields } from '../controllers/app-controller.js';
import { setLocationForFulfillments } from '../controllers/fulfillment-service-controller.js';
import { db } from '../db.js';
import type { Session } from '../session.js';

export async function registerShop(
	req: Request,
	res: Response,
	next: NextFunction
) {
	const session: Session = res.locals.shopify.session;
	await db.installation.upsert({
		where: {
			domain_courier: {
				domain: session.shop,
				courier: $Enums.Courier.HFD,
			},
		},
		update: {},
		create: {
			domain: session.shop,
			settings: {
				create: {},
			},
		},
	});
	await setLocationForFulfillments(session, true);
	await createLocationMetafields(session, HFD_LOCATION_METAFIELDS_DEFINITIONS);
	return next();
}
