import type { AuthQuery } from '@shopify/shopify-api';
import type { NextFunction, Request, Response } from 'express';
import { HTTP_CODES } from '../constants.js';
import shopify from '../shopify.js';

export async function authProxy(
	req: Request,
	res: Response,
	next: NextFunction
) {
	try {
		const isValid = await shopify.api.utils.validateHmac(
			req.query as AuthQuery,
			{
				signator: 'appProxy',
			}
		);
		if (isValid) {
			return next();
		}
		throw new Error('Invalid HMAC');
	} catch {
		res.status(HTTP_CODES.UNAUTHORIZED).json({
			success: false,
			message: 'Unauthorized',
		});
	}
}
