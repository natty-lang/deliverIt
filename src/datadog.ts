import { client, v2 } from '@datadog/datadog-api-client';
import httpContext from 'express-http-context';
import { config } from './utils/index.js';

const configuration = client.createConfiguration({
	authMethods: {
		apiKeyAuth: config('dataDogApiKey'),
	},
});
configuration.setServerVariables({
	site: 'datadoghq.eu',
});
const apiInstance = new v2.LogsApi(configuration);

export type LogMessage = {
	[key: string]: unknown;
	message: string;
	status?: LogMessageStatus;
};
export type LogMessageStatus = 'info' | 'warn' | 'error';

export function dd(content: LogMessage) {
	const logCount = httpContext.get('logCount');
	httpContext.set('logCount', logCount + 1);
	const traceId = httpContext.get('traceId');
	const params: v2.LogsApiSubmitLogRequest = {
		body: [
			{
				ddsource: 'nodejs',
				ddtags: traceId,
				message: JSON.stringify({
					traceId,
					status: content.status || 'info',
					numerator: logCount,
					logKey: httpContext.get('logKey'),
					...content,
				}),
				service: config('appName'),
			},
		],
		contentEncoding: 'gzip',
	};

	if (config('env') === 'production') {
		return apiInstance.submitLog(params).catch(console.error);
	}
	if (config('useLocalLogs') === 'true') {
		console.dir(JSON.parse(params.body[0].message), {
			depth: Number.POSITIVE_INFINITY,
		});
	}
}
