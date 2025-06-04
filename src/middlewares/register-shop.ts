import { $Enums } from '@prisma/client';
import type { NextFunction, Request, Response } from 'express';
import { db } from '../db.js';
import type { Session } from '../session.js';
import { config } from '../utils/config.js';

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

	return next();
}
