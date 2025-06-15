import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import cors from 'cors';
import express from 'express';
import httpContext from 'express-http-context';
import serveStatic from 'serve-static';

import { HTTP_CODES } from './constants.js';
import { dd } from './datadog.js';
import {
	apiLogger,
	errorHandler,
	flowAuth,
	registerShop,
	webhooksApiLogger,
} from './middlewares/index.js';
import shopify from './shopify.js';
import { config } from './utils/config.js';
import webhooks from './webhooks.js';

import type { GraphqlQueryError } from '@shopify/shopify-api';
import {
	flowRouter,
	fulfillmentServiceRouter,
	hfdStatusesRouter,
	sendOrdersRouter,
	settingsRouter,
	shippingsRouter,
} from './routes/index.js';

const backendPort = process.env.BACKEND_PORT as string;
const envPort = process.env.PORT as string;
const PORT = Number.parseInt(backendPort || envPort, 10);

const STATIC_PATH =
	process.env.NODE_ENV === 'production'
		? `${process.cwd()}/frontend/dist`
		: `${process.cwd()}/frontend/`;

const app = express();

// Set up Shopify authentication and webhook handling
app.get(shopify.config.auth.path, shopify.auth.begin());
app.get(
	shopify.config.auth.callbackPath,
	shopify.auth.callback(),
	registerShop,
	shopify.redirectToShopifyOrAppRoot()
);

app.use(httpContext.middleware);

// Webhooks endpoint MUST be above the express.json() middleware
app.post(
	shopify.config.webhooks.path,
	webhooksApiLogger,
	shopify.processWebhooks({ webhookHandlers: webhooks })
);

// DO NOT move this middleware about the "shopify.config.webhooks.path" route
app.use(express.json());

app.use('/api', apiLogger);
app.use('/api/hfd/flow/delivery', flowAuth, flowRouter);
app.use('/hfd/labels', shopify.ensureInstalledOnShop(), shippingsRouter);
app.use('/api/hfd/status', hfdStatusesRouter);
app.use('/api/fulfillment-service', fulfillmentServiceRouter);

// All endpoints after this point will require an active session
app.use(
	'/api/*',
	cors({
		origin: ['https://extensions.shopifycdn.com', 'https://admin.shopify.com'],
		methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
		allowedHeaders: ['Content-Type', 'Authorization'],
	}),
	shopify.validateAuthenticatedSession()
);
app.use('/api/settings', settingsRouter);
app.use('/api/hfd/admin/delivery', sendOrdersRouter);

app.use(serveStatic(STATIC_PATH, { index: false }));

app.use('/exitiframe', shopify.ensureInstalledOnShop(), async (_req, res) => {
	const htmlContent = readFileSync(join(STATIC_PATH, 'index.html'), 'utf-8');
	const transformedHtml = htmlContent.replace(
		/%SHOPIFY_API_KEY%/g,
		config('ShopifyApiKey')
	);

	res
		.status(HTTP_CODES.SUCCESS)
		.set('Content-Type', 'text/html')
		.send(transformedHtml);
});

app.use('/*', shopify.ensureInstalledOnShop(), async (_req, res) => {
	const htmlContent = readFileSync(join(STATIC_PATH, 'index.html'), 'utf-8');
	const transformedHtml = htmlContent.replace(
		/%SHOPIFY_API_KEY%/g,
		config('ShopifyApiKey')
	);

	res
		.status(HTTP_CODES.SUCCESS)
		.set('Content-Type', 'text/html')
		.send(transformedHtml);
});

app.use(errorHandler);

process.on('unhandledRejection', (reason) => {
	dd({
		message: 'Unhandled Rejection',
		status: 'error',
		error: (reason as Error).message,
		stack: (reason as Error).stack,
		body: (reason as GraphqlQueryError).body?.errors,
		headers: (reason as GraphqlQueryError).headers,
	});
});

process.on('uncaughtException', (reason, promise) => {
	dd({
		message: 'Uncaught Exception',
		status: 'error',
		error: (reason as Error).message,
		stack: (reason as Error).stack,
		reason,
		promise,
	});
});

app.listen(PORT);
