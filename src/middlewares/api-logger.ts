import type { NextFunction, Request, Response } from 'express';
import httpContext from 'express-http-context';
import { v4 as uuidv4 } from 'uuid';

import { dd } from '../datadog.js';

export function apiLogger(req: Request, res: Response, next: NextFunction) {
	const traceId = uuidv4();
	httpContext.set('traceId', traceId);
	res.setHeader('X-Boa-Trace-Id', traceId);

	httpContext.set('logCount', 1);

	const startTime = performance.now();

	dd({
		message: `API request started for ${req.method} ${req.url}`,
		endpoint: req.url,
		path: req.path,
		headers: req.headers,
		params: req.params,
		method: req.method,
		queryParams: req.query,
		body: req.body,
	});

	// Keep reference to the original res.json method
	const originalJson = res.json;
	res.json = function (data: unknown) {
		const endTime = performance.now();
		const durationInSeconds = ((endTime - startTime) / 1000).toFixed(2);

		dd({
			message: `API request completed for ${req.method} ${req.url}. Duration: ${durationInSeconds} seconds`,
			body: data,
			statusCode: res.status,
		});

		// Call the original res.json method and return its result
		return originalJson.call(this, data);
	};

	next();
}
