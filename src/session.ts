import type { Request, Response } from 'express';
import { HTTP_CODES } from './constants.js';
import { HttpException } from './exceptions/index.js';
import shopify from './shopify.js';
import type {
	BoaRouteRequest,
	BoaRouteResponse,
} from './types/routes.types.js';

export { Session } from '@shopify/shopify-api';

/* 
For requests initiated from the Shopify admin (embedded pages and extensions).
Extracts the session id from the request headers and verifies it 
*/
async function getSessionId(
	req: Request | BoaRouteRequest,
	res: Response | BoaRouteResponse
): Promise<string> {
	const sessionId = await shopify.api.session.getCurrentId({
		isOnline: false,
		rawRequest: req as BoaRouteRequest,
		rawResponse: res,
	});
	if (!sessionId) {
		throw new HttpException('Unauthorized session', HTTP_CODES.UNAUTHORIZED);
	}
	return sessionId;
}

/*
Queries a session object from the database using the session storage adapter by the current session id.
Use for requests initiated from the Shopify admin (embedded pages and extensions).
*/
export async function getSessionFromStorage(
	req: Request | BoaRouteRequest,
	res: Response | BoaRouteResponse
) {
	const sessionId = await getSessionId(req, res);
	const session = await shopify.config.sessionStorage.loadSession(sessionId);
	if (!session) {
		throw new HttpException('Unauthorized session', HTTP_CODES.UNAUTHORIZED);
	}
	return session;
}

/*
Queries a session object from the database using the session storage adapter by the shop's domain.
Use for "manually" querying a session during a background running process (webhooks, external API calls, cron jobs, etc.)
*/
export async function getOfflineSessionFromStorage(domain: string | undefined) {
	if (!domain) {
		throw new HttpException('Missing shop domain', HTTP_CODES.BAD_REQUEST);
	}
	const sessionId = shopify.api.session.getOfflineId(domain);
	const session = await shopify.config.sessionStorage.loadSession(sessionId);
	if (!session) {
		throw new HttpException('Unauthorized session', HTTP_CODES.UNAUTHORIZED);
	}
	return session;
}
