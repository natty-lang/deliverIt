/*
	A custom retry mechanism that enables retrying every time, based on specific error messages and based on specific error codes.
	The withRetry function gets an async function as its first param (required) and runs it.
	If it fails, it decides whether or not to retry it based on the other optional params.
	@param validation -
	 validation.codes: You can pass in an array of http status codes - if the response is one of those - it will retry automatically
	 validation.messages: You can pass in an array of error messages - if the response throws an error (e.message) that CONTAINS one of the strings - it will retry automatically
	 validation.retryOnServerError: Whether or not you want to retry on server error (status 500 and up). true means keep trying, false means if there's a server error stop retrying
	Once you've passed a message or a code, it will only check those. If you didn't pass anything - it will keep retrying
	@param maxRetry - the number of times the function will retry
	@param wait - the number of milliseconds that the function will wait between each retry

	If any of the retries is successful - the function will return the data as if it was never retried.
	If the retry fails (either because of validation or exhaust the number of retries) - the function will throw the LAST error that was thrown.
*/

import type { HttpResponseError } from '@shopify/shopify-api';
import type { AxiosError } from 'axios';
import { HTTP_CODES } from '../constants.js';
import { dd } from '../datadog.js';
import { sleep } from './sleep.js';
export type RetryValidation = {
	codes?: number[];
	messages?: string[];
	retryOnServerError?: boolean;
};

export async function withRetry<T>(
	fn: () => Promise<T>,
	validation: RetryValidation = { retryOnServerError: true },
	maxRetry = 3,
	wait = 1500
) {
	try {
		const response = await fn();
		return response;
	} catch (e) {
		dd({
			message: 'Catch retry',
			error: (e as Error).message || 'No message',
			code:
				(e as HttpResponseError).response?.code ||
				(e as AxiosError).code ||
				'No code',
		});
		if (maxRetry - 1 <= 0) {
			dd({
				message: 'Stop retrying - Too many attempts',
				reason: 'Too many attempts',
			});
			throw e;
		}
		// Fail because of an non validated message
		const isValidatedMessage = validation.messages?.find((message) =>
			(e as Error).message.toLowerCase().includes(message.toLowerCase())
		);
		if (
			validation.messages?.length &&
			!isValidatedMessage &&
			!validation.codes?.length
		) {
			dd({
				message: 'Stop retrying - Non validated message',
				reason: 'Non validated message',
				data: (e as Error).message || 'No Error Message :(',
			});
			throw e;
		}

		// Fail because of an non validated code
		if (
			validation.codes?.length &&
			!(
				validation.codes?.includes((e as HttpResponseError).response?.code) ||
				validation.codes?.includes((e as AxiosError).status as number)
			) &&
			!isValidatedMessage
		) {
			dd({
				message: 'Stop retrying - Non validated code',
				reason: 'Non validated code',
				data: (e as HttpResponseError).response?.code || 'No Error Code :(',
			});
			throw e;
		}
		// Fail because of an external server error
		if (
			validation.retryOnServerError &&
			Number((e as AxiosError).status) >= HTTP_CODES.ERROR
		) {
			dd({
				message: 'Stop retrying - Skip external server error',
				reason: 'Skip external server error',
				data: {
					code: Number((e as AxiosError).status) || 'No Error Code :(',
					message: (e as AxiosError).message,
				},
			});
			throw e;
		}
		await sleep(wait);
		dd({
			message: 'Retry',
		});
		return withRetry(fn, validation, maxRetry - 1, wait);
	}
}
