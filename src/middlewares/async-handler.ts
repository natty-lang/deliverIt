import type qs from 'qs';
import type {
	BoaRouteHandler,
	GeneralErrorResponse,
	GeneralSuccessResponse,
	NoRequestParams,
} from '../types/routes.types.js';

export function asyncHandler<
	B = unknown,
	P = NoRequestParams,
	Q = qs.ParsedQs,
	S = GeneralSuccessResponse,
	E = GeneralErrorResponse,
>(fn: BoaRouteHandler<B, P, Q, S, E>): BoaRouteHandler<B, P, Q, S, E> {
	return (req, res, next) => fn(req, res, next).catch(next);
}
