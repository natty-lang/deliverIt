import httpContext from 'express-http-context';

import { v4 as uuidv4 } from 'uuid';
import { dd } from '../datadog.js';
import { returnErrorResponse } from '../utils/error-response.js';
import type { Command } from './commands.js';

export function commandHandler(command: Command) {
	return async () => {
		const traceId = uuidv4();
		httpContext.set('traceId', traceId);
		httpContext.set('logCount', 1);
		httpContext.set('logKey', command.name);

		const startTime = new Date();

		dd({
			message: `Cron task started for ${command.name}`,
			taskName: command.name,
		});
		if (typeof command.task !== 'string') {
			try {
				await command.task();
			} catch (e) {
				returnErrorResponse(e);
			}
		}
		const endTime = new Date();
		const durationInSeconds = (
			(endTime.getTime() - startTime.getTime()) /
			1000
		).toFixed(2);

		dd({
			message: `Cron task completed for ${command.name}. Duration: ${durationInSeconds} seconds`,
		});
	};
}
