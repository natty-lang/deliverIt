import { HTTP_CODES } from '../constants.js';
import type {
	BoaRouteRequest,
	BoaRouteResponse,
} from '../types/routes.types.js';

export async function fulfillmentOrderStatus(
	__: BoaRouteRequest,
	res: BoaRouteResponse
) {
	res.status(HTTP_CODES.SUCCESS).json({
		success: true,
		message: 'Fulfillment order status received',
	});
}
