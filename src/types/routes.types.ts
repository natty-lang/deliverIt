import type { NextFunction, Request, Response } from 'express';
import type qs from 'qs';

/*
Usage: 
param B = Request body type
param P = Request params
Param Q = Request query string
If you need only Q for example pass unknown to B and NoRequestParams to P
*/
export type BoaRouteRequest<
	B = unknown,
	P = NoRequestParams,
	Q = qs.ParsedQs,
> = Request<P, unknown, B, Q>;
export type BoaRouteResponse<
	S = GeneralSuccessResponse,
	E = GeneralErrorResponse,
> = Response<S | E>;

export type NoRequestParams = unknown;
export type GeneralResponse = {
	success: boolean;
	message: Capitalize<string>;
};
export type GeneralSuccessResponse = {
	success: true;
	[key: PropertyKey]: unknown;
};
export type GeneralErrorResponse = {
	success: false;
	message: Capitalize<string>;
};

export type ExpressRouteHandler = (
	req: Request,
	res: Response,
	next: NextFunction
) => void | Promise<void>;

export type BoaRouteHandler<
	B = unknown,
	P = NoRequestParams,
	Q = qs.ParsedQs,
	S = GeneralSuccessResponse,
	E = GeneralErrorResponse,
> = (
	req: BoaRouteRequest<B, P, Q>,
	res: BoaRouteResponse<S, E>,
	next: NextFunction
) => Promise<void>;

export type RouteHandler = {
	method: 'get' | 'post' | 'put' | 'delete' | 'patch' | 'options';
	path: string;
	middlewares: ExpressRouteHandler[];
	// biome-ignore lint/suspicious/noExplicitAny: <explanation>
	handler: BoaRouteHandler<any, any, any, any, any>;
};
