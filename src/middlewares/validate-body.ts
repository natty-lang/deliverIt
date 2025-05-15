import type { NextFunction } from 'express';
import { ZodError, type ZodSchema } from 'zod';
import { HTTP_CODES } from '../constants.js';
import { HttpException } from '../exceptions/http-exception.js';
import type {
	BoaRouteRequest,
	BoaRouteResponse,
} from '../types/routes.types.js';

export function validateBody<T>(schema: ZodSchema<T>) {
	return (req: BoaRouteRequest, res: BoaRouteResponse, next: NextFunction) => {
		try {
			const validatedData = schema.parse(req.body);
			req.body = validatedData;
			next();
		} catch (error) {
			if (error instanceof ZodError) {
				const [firstError] = error.errors;
				const errorPath = firstError.path.join('.') || 'error';
				next(
					new HttpException(
						`Validation error at ${errorPath}: ${firstError.message}` as Capitalize<string>,
						HTTP_CODES.BAD_REQUEST
					)
				);
			} else {
				next(error);
			}
		}
	};
}
