import { Router } from 'express';
import * as handlers from '../handlers/shippings-router-handlers.js';
import type { RouteHandler } from '../types/index.js';
import { registerRoutes } from './index.js';

const routes: RouteHandler[] = [
	{
		method: 'get',
		path: '/:shippingNumber/:fulfillmentOrderId',
		middlewares: [],
		handler: handlers.getHFDShippingLabel,
	},
];

export const shippingsRouter = registerRoutes(
	Router({
		mergeParams: true,
	}),
	routes
);
