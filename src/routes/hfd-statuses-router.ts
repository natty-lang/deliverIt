import { Router } from 'express';
import * as handlers from '../handlers/hfd-statuses-router-handlers.js';
import { basicAuth } from '../middlewares/index.js';
import type { RouteHandler } from '../types/index.js';
import { registerRoutes } from './index.js';

// Each element in the array is a route
const routes: RouteHandler[] = [
	{
		method: 'post',
		path: '/:domain',
		middlewares: [basicAuth],
		handler: handlers.handleHfdStatusUpdate,
	},
];

export const hfdStatusesRouter = registerRoutes(
	Router({
		mergeParams: true,
	}),
	routes
);
