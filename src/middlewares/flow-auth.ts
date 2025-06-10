import type { NextFunction, Request, Response } from 'express';
import { HTTP_CODES } from '../constants.js';
import shopify from '../shopify.js';

const failedAuthenticationResponse = {
	success: false,
	message: 'Unauthorized',
};
export async function flowAuth(
	req: Request,
	res: Response,
	next: NextFunction
) {
	const result = await shopify.api.flow.validate({
		rawBody: JSON.stringify(req.body).replace(/\//g, '\\/'),
		rawRequest: req,
		rawResponse: res,
	});
	if (!result.valid) {
		res.status(HTTP_CODES.UNAUTHORIZED).json(failedAuthenticationResponse);
		return;
	}
	return next();
}
