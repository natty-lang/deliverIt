import { Router } from 'express';
import * as handlers from '../handlers/example-router-handlers.js';
import { basicAuth, validateBody } from '../middlewares/index.js';
import { examplePostDataRequestSchema } from '../types/example-router.types.js';
import type { RouteHandler } from '../types/index.js';
import { registerRoutes } from './index.js';

// Each element in the array is a route
const routes: RouteHandler[] = [
	{
		method: 'get',
		path: '/',
		middlewares: [], // Optional route-specific middlewares
		handler: handlers.getExampleData,
	},
	{
		method: 'post',
		path: '/',
		middlewares: [basicAuth, validateBody(examplePostDataRequestSchema)],
		handler: handlers.createExampleData,
	},
];

// Just change the variable name (e.g productsRouter instead of exampleRouter)
export const exampleRouter = registerRoutes(
	Router({
		mergeParams: true,
	}),
	routes
);
