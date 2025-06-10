import { Router } from 'express';
import * as handlers from '../handlers/send-orders-route-handler.js';
import type { RouteHandler } from '../types/index.js';
import { registerRoutes } from './index.js';

const routes: RouteHandler[] = [
	{
		method: 'post',
		path: '/bulk',
		middlewares: [],
		handler: handlers.sendHFDOrdersInBulk,
	},
	{
		method: 'post',
		path: '/single',
		middlewares: [],
		handler: handlers.sendHFDSingleOrder,
	},
];

// Just change the variable name (e.g productsRouter instead of exampleRouter)
export const sendOrdersRouter = registerRoutes(
	Router({
		mergeParams: true,
	}),
	routes
);
