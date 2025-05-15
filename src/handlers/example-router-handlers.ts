import httpContext from 'express-http-context';

import { HTTP_CODES } from '../constants.js';
import type {
	ExampleGetDataParams,
	ExampleGetDataQuery,
	ExampleGetDataResponse,
	ExamplePostDataRequest,
} from '../types/example-router.types.js';
import type {
	BoaRouteRequest,
	BoaRouteResponse,
} from '../types/routes.types.js';

export async function getExampleData(
	req: BoaRouteRequest<unknown, ExampleGetDataParams, ExampleGetDataQuery>,
	res: BoaRouteResponse<ExampleGetDataResponse>
) {
	httpContext.set('logKey', '123');
	httpContext.set('subservice', '123');
	res.status(HTTP_CODES.SUCCESS).json({ success: true, data: '123' });
}

export async function createExampleData(
	req: BoaRouteRequest<ExamplePostDataRequest>,
	res: BoaRouteResponse
) {
	httpContext.set('logKey', req.body.id);
	httpContext.set('subservice', '123');
	res.status(HTTP_CODES.SUCCESS).json({ success: true, data: '123' });
}
