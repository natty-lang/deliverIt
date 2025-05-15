import type { NextFunction, Request, Response } from 'express';
import httpContext from 'express-http-context';
import { v4 as uuidv4 } from 'uuid';

import { dd } from '../datadog.js';

export function webhooksApiLogger(
	req: Request,
	res: Response,
	next: NextFunction
) {
	const traceId = uuidv4();
	httpContext.set('traceId', traceId);
	res.setHeader('X-Boa-Trace-Id', traceId);

	httpContext.set('logCount', 1);

	httpContext.set('logKey', 'webhook');

	const startTime = performance.now();

	dd({
		message: `${req.get('X-Shopify-Topic')} Webhook started`,
		topic: req.get('X-Shopify-Topic'),
		shop: req.get('X-Shopify-Shop-Domain'),
		webhookId: req.get('X-Shopify-Webhook-Id'),
		eventId: req.get('X-Shopify-Event-Id'),
		triggerTime: req.get('X-Shopify-Triggered-At'),
	});

	res.on('finish', () => {
		const endTime = performance.now();
		const durationInSeconds = ((endTime - startTime) / 1000).toFixed(2);
		dd({
			message: `${req.get(
				'X-Shopify-Topic'
			)} Webhook completed. Duration: ${durationInSeconds} seconds`,
			headers: { ...req.headers },
			shop: req.get('X-Shopify-Shop-Domain'),
			webhookId: req.get('X-Shopify-Webhook-Id'),
			eventId: req.get('X-Shopify-Event-Id'),
			triggerTime: req.get('X-Shopify-Triggered-At'),
		});
	});

	next();
}
