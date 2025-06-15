import { Router } from 'express';
import * as handlers from '../handlers/fulfillment-service-router-handlers.js';
import type { RouteHandler } from '../types/index.js';
import { registerRoutes } from './index.js';

const routes: RouteHandler[] = [
	{
		method: 'post',
		path: '/fulfillment_order_notification', // Shopify webhook for fulfillment order requests: create/cancel
		middlewares: [],
		handler: handlers.fulfillmentOrderStatus,
	},
];

export const fulfillmentServiceRouter = registerRoutes(
	Router({
		mergeParams: true,
	}),
	routes
);
