import type { Router } from 'express';
import { asyncHandler } from '../middlewares/index.js';
import type {
	BoaRouteHandler,
	ExpressRouteHandler,
	RouteHandler,
} from '../types/routes.types.js';

export { exampleRouter } from './example-router.js';
export { flowRouter } from './flow-router.js';
export { sendOrdersRouter } from './send-orders-router.js';
export { shippingsRouter } from './shippings-router.js';
export { settingsRouter } from './settings-router.js';
export { hfdStatusesRouter } from './hfd-statuses-router.js';
export { fulfillmentServiceRouter } from './fulfillment-service-router.js';

// Helper function to wrap all route handlers with built-in error handling
export function registerRoutes(router: Router, routes: RouteHandler[]) {
	for (const route of routes) {
		const routeConfig: [
			string,
			...ExpressRouteHandler[],
			// biome-ignore lint/suspicious/noExplicitAny: <explanation>
			BoaRouteHandler<any, any, any, any, any>,
		] = [route.path, ...(route.middlewares || []), asyncHandler(route.handler)];

		router[route.method](...routeConfig);
	}
	return router;
}
