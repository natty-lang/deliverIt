import type { NextFunction, Request, Response } from 'express';
import type { HttpException } from '../exceptions/index.js';
import { returnErrorResponse } from '../utils/index.js';

export function errorHandler(
	e: Error | HttpException,
	req: Request,
	res: Response,
	next: NextFunction
): void {
	returnErrorResponse(e, res);
	next();
}
