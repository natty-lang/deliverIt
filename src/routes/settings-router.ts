import { Router } from 'express';
import * as handlers from '../handlers/settings-router-handlers.js';
import type { RouteHandler } from '../types/index.js';
import { registerRoutes } from './index.js';

// Each element in the array is a route
const routes: RouteHandler[] = [
	{
		method: 'get',
		path: '/',
		middlewares: [],
		handler: handlers.getAppSettings,
	},
	{
		method: 'post',
		path: '/',
		middlewares: [],
		handler: handlers.setAppSettings,
	},
];

export const settingsRouter = registerRoutes(
	Router({
		mergeParams: true,
	}),
	routes
);
