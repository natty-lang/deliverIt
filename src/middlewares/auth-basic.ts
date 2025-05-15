import type { NextFunction, Request, Response } from 'express';
import { HTTP_CODES } from '../constants.js';
import { config } from '../utils/config.js';

const failedAuthenticationResponse = {
	success: false,
	message: 'Unauthorized',
};

export function basicAuth(req: Request, res: Response, next: NextFunction) {
	const authHeader = req.get('Authorization');
	if (!authHeader) {
		res.status(HTTP_CODES.UNAUTHORIZED).json(failedAuthenticationResponse);
		return;
	}
	const [_, auth] = authHeader.split(' ');
	const [login, password] = Buffer.from(auth, 'base64').toString().split(':');

	if (
		login === config('basicAuthUsername') &&
		password === config('basicAuthPassword')
	) {
		return next();
	}

	res.status(HTTP_CODES.UNAUTHORIZED).json(failedAuthenticationResponse);
}
