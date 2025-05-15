/*
	The monitoredAxios is an axios instance connected to Datadog. It logs every request and its response automatically. Use it like any other axios request.
	The monitoredAxiosWithRetry is the same as monitoredAxios but it has a built-in retry functionality with default configurations (defined at src/utils/retry.ts).
	In case you want to control the withRetry function's arguments, you can invoke it manually:
		const cb = async () => monitoredAxios.post('https://example.com', body);
		const { data: enginiResponse } = await withRetry(cb, validation, maxRetries, wait);
*/

import axios, {
	type AxiosResponse,
	type AxiosError,
	type InternalAxiosRequestConfig,
	type AxiosInstance,
} from 'axios';
import { dd } from '../../datadog.js';
import { withRetry } from '../../utils/retry.js';

// Create an instance of Axios
export const monitoredAxios = axios.create();

// Request interceptor to log the request details
monitoredAxios.interceptors.request.use(
	(request: InternalAxiosRequestConfig) => {
		dd({
			message: `${request.method?.toUpperCase()} Request to ${request.url}`,
			url: request.url,
			method: request.method?.toUpperCase(),
			body: request.data,
			headers: request.headers,
		});
		return request;
	},
	(error: AxiosError) => {
		// Log request error
		dd({ message: 'Request Error:', error });
		return Promise.reject(error);
	}
);

// Response interceptor to log the response details
monitoredAxios.interceptors.response.use(
	(response: AxiosResponse) => {
		dd({
			message: `Response from ${response.config.url}`,
			url: response.config.url,
			body: response.data,
			headers: response.headers,
		});
		return response;
	},
	(error: AxiosError) => {
		if (error.response) {
			dd({
				message: `Error from ${error.response.config.url}`,
				url: error.response.config.url,
				body: error.response.data,
				headers: error.response.headers,
			});
		} else {
			dd({ message: `Response Error:, ${error.message}` });
		}
		return Promise.reject(error);
	}
);

export const monitoredAxiosWithRetry: AxiosInstance =
	Object.create(monitoredAxios);

for (const method of [
	'get',
	'post',
	'put',
	'patch',
	'delete',
	'head',
	'options',
	'request',
] as const) {
	// biome-ignore lint/suspicious/noExplicitAny: <explanation>
	(monitoredAxiosWithRetry as any)[method] = async (...args: any[]) => {
		// biome-ignore lint/suspicious/noExplicitAny: <explanation>
		return withRetry(() => (monitoredAxios as any)[method](...args));
	};
}
