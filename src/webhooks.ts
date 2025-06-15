import {
	DeliveryMethod,
	type HttpWebhookHandlerWithCallback,
	type WebhookHandlerFunction,
} from '@shopify/shopify-api';
import httpContext from 'express-http-context';
import { dd } from './datadog.js';
import * as webhooksHandlers from './handlers/webhooks-handlers.js';
import shopify from './shopify.js';
import { WebhookSubscriptionTopic } from './types/shopify.graphql.types.js';

const handlers: Partial<Record<Topic | PublicTopic, CustomHandler>> = {
	CUSTOMERS_REDACT: async () => {
		return;
	},
	CUSTOMERS_DATA_REQUEST: async () => {
		return;
	},
	SHOP_REDACT: async () => {
		return;
	},
	[WebhookSubscriptionTopic.AppSubscriptionsUpdate]:
		webhooksHandlers.appSubscriptionsUpdateWebhookHandler,
	[WebhookSubscriptionTopic.FulfillmentOrdersCancelled]:
		webhooksHandlers.cancelFulfillmentOrderWebhookHandler,
	[WebhookSubscriptionTopic.OrdersEdited]:
		webhooksHandlers.orderEditWebhookHandler,
	[WebhookSubscriptionTopic.FulfillmentOrdersOrderRoutingComplete]:
		webhooksHandlers.orderRoutingCompleteWebhookHandler,
	[WebhookSubscriptionTopic.FulfillmentOrdersFulfillmentRequestSubmitted]:
		webhooksHandlers.fulfillmentOrderFulfillmentRequested,
	[WebhookSubscriptionTopic.FulfillmentsCreate]:
		webhooksHandlers.fulfillmentsCreateWebhookHandler,
	[WebhookSubscriptionTopic.FulfillmentOrdersMoved]:
		webhooksHandlers.fulfillmentOrderMovedWebhookHandler,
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
type PublicTopic =
	| 'CUSTOMERS_DATA_REQUEST'
	| 'CUSTOMERS_REDACT'
	| 'SHOP_REDACT';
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
