import type { Order } from '../types/shopify.rest.types.js';

export async function ordersCreateWebhookHandler(body: Order) {
	console.log(body);
}
