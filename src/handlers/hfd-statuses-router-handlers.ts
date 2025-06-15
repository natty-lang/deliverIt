import httpContext from 'express-http-context';
import { HTTP_CODES } from '../constants.js';
import {
	createFulfillmentEvent,
	getFulfillmentByOrderTag,
	getFulfillmentEventStatus,
} from '../controllers/fulfillments-controller.js';
import { HttpException } from '../exceptions/http-exception.js';
import { getOfflineSessionFromStorage } from '../session.js';
import type {
	HFDStatusUpdateBody,
	HFDStatusUpdateParams,
} from '../types/hfd-statuses-router.types.js';
import type {
	BoaRouteRequest,
	BoaRouteResponse,
} from '../types/routes.types.js';
import { gidToRestId } from '../utils/gid-to-rest-id.js';

export async function handleHfdStatusUpdate(
	req: BoaRouteRequest<HFDStatusUpdateBody, HFDStatusUpdateParams>,
	res: BoaRouteResponse
) {
	httpContext.set('logKey', req.body.shipmentId);
	httpContext.set('subservice', 'hfd-update-status');
	const session = await getOfflineSessionFromStorage(
		`${req.params.domain}.myshopify.com`
	);
	const fulfillmentId = await getFulfillmentByOrderTag(
		session,
		req.body.shipmentId,
		{ statusCode: req.body.statusCode, statusMessage: req.body.statusDesc }
	);
	if (!fulfillmentId) {
		// Do not throw an error here, because HFD will not handle it
		res
			.status(HTTP_CODES.SUCCESS)
			.json({ success: false, message: 'Fulfillment was not found' });
		return;
	}
	httpContext.set('logKey', gidToRestId(fulfillmentId));

	const fulfillmentEventStatus = getFulfillmentEventStatus(req.body.statusCode);
	if (!fulfillmentEventStatus) {
		// Do not throw an error here, because HFD will not handle it
		res
			.status(HTTP_CODES.SUCCESS)
			.json({ success: false, message: 'Invalid status code' });
		return;
	}
	await createFulfillmentEvent(session, {
		fulfillmentId: fulfillmentId,
		status: fulfillmentEventStatus,
		message: req.body.statusDesc,
	});
	res.status(HTTP_CODES.SUCCESS).json({ success: true });
}
