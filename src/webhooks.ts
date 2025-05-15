import {
	DeliveryMethod,
	type HttpWebhookHandlerWithCallback,
	type WebhookHandlerFunction,
} from '@shopify/shopify-api';
import httpContext from 'express-http-context';
import { dd } from './datadog.js';
import shopify from './shopify.js';
// biome-ignore lint/style/useImportType: When you actually create a webhook it's not "just" a type but a usable enum
import { WebhookSubscriptionTopic } from './types/shopify.graphql.types.js';
// import * as webhooksHandlers from './handlers/webhooks-handlers.js';

const handlers: Partial<Record<Topic, CustomHandler>> = {
	// [WebhookSubscriptionTopic.OrdersCreate]: webhooksHandlers.ordersCreateWebhookHandler,
};

// ** DO NOT MODIFY THE FILE UNDER THIS LINE **

const webhooksConfig: Record<Topic, HttpWebhookHandlerWithCallback> =
	Object.entries(handlers).reduce(
		(configs, [topic, handler]) => ({
			// biome-ignore lint/performance/noAccumulatingSpread: <explanation>
			...configs,
			[topic]: createWebhookHandler(handler),
		}),
		{} as Record<Topic, HttpWebhookHandlerWithCallback>
	);

type Topic = `${WebhookSubscriptionTopic}`;
// biome-ignore lint/suspicious/noExplicitAny: <explanation>
type CustomHandler<T = any> = (body: T, shop: string) => Promise<void>;

// Helper function to convert our simple handler to the required WebhookHandlerFunction
function createWebhookCallback(handler: CustomHandler): WebhookHandlerFunction {
	return async (
		topic: string,
		shop: string,
		body: string,
		webhookId: string
	) => {
		const data = JSON.parse(body);
		httpContext.set('logKey', data?.id || topic);
		dd({
			message: `${topic} webhook data`,
			data,
			shop,
			webhookId,
		});
		handler(data, shop);
	};
}

// Helper function to create webhook configurations
function createWebhookHandler(
	handler: CustomHandler
): HttpWebhookHandlerWithCallback {
	return {
		deliveryMethod: DeliveryMethod.Http,
		callbackUrl: shopify.config.webhooks.path,
		callback: createWebhookCallback(handler),
	};
}

export default webhooksConfig;
