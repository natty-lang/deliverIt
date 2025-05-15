import { ApiVersion } from '@shopify/shopify-api';
import { restResources } from '@shopify/shopify-api/rest/admin/2025-04';
import { shopifyApp } from '@shopify/shopify-app-express';
import { PrismaSessionStorage } from '@shopify/shopify-app-session-storage-prisma';
import { prisma } from './db.js';

const SHOPIFY_INFO_MESSAGE_CODE = 2;
const SHOPIFY_WARNING_MESSAGE_CODE = 1;

const shopify = shopifyApp({
	api: {
		apiVersion: ApiVersion.April25,
		restResources,
		logger: {
			log: shopifyApiLogger,
		},
		future: {
			unstable_managedPricingSupport: true,
		},
	},
	auth: {
		path: '/api/auth',
		callbackPath: '/api/auth/callback',
	},
	webhooks: {
		path: '/api/webhooks',
	},
	sessionStorage: new PrismaSessionStorage(prisma),
});

type Message = string | { [key: string]: unknown };

export function shopifyApiLogger(severity: number, message: Message): void {
	if (severity === SHOPIFY_INFO_MESSAGE_CODE) {
		// Disable all info messages
		return;
	}
	if (severity === SHOPIFY_WARNING_MESSAGE_CODE) {
		// Deprecation notices to server console
		console.warn(message);
	}
	console.log(message);
}

export const restClient = shopify.api.rest as typeof restResources;

export default shopify;
