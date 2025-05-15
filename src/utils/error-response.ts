import { HttpResponseError } from '@shopify/shopify-api';
import type { Response } from 'express';

import { HTTP_CODES } from '../constants.js';
import { dd } from '../datadog.js';
import { HttpException } from '../exceptions/index.js';

function getResponseDetails(e: unknown) {
	if (e instanceof HttpException) {
		return {
			status: e.status,
			message: e.message,
		};
	}
	if (e instanceof HttpResponseError) {
		const errors = e.response?.body?.errors;
		if (!errors) {
			return {
				status: e.response.code,
				message: e.response.statusText,
			};
		}
		const errorKey = Object.keys(errors)[0];
		return {
			status: e.response.code,
			message: `${errorKey} ${errors[errorKey][0]}`,
		};
	}
	return {
		status: HTTP_CODES.ERROR,
		message: (e as Error).message,
	};
}

export function returnErrorResponse(e: unknown, res?: Response) {
	const error = getResponseDetails(e);
	dd({
		status: 'error',
		message: error.message || 'Internal Server Error',
		statusCode: error.status,
		stackTrace: (e as Error).stack,
	});
	if (!res) {
		return;
	}
	res?.status(error.status).json({
		success: false,
		message: error.message,
	});
}
