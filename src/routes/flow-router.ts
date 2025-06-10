import { Router } from 'express';
import * as handlers from '../handlers/flow-route-handler.js';
import type { RouteHandler } from '../types/index.js';
import { registerRoutes } from './index.js';

const routes: RouteHandler[] = [
	{
		method: 'post',
		path: '/single',
		middlewares: [],
		handler: handlers.sendHFDFlowSingleOrder,
	},
];

export const flowRouter = registerRoutes(
	Router({
		mergeParams: true,
	}),
	routes
);
