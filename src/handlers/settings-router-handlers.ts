import httpContext from 'express-http-context';
import { COURIERS, HTTP_CODES, SUBSCRIPTION_PLANS } from '../constants.js';
import {
	getSettingsByDomainAndCourier,
	updateAppSettings,
} from '../controllers/app-controller.js';
import { getAppBillingData } from '../controllers/billing-controller.js';
import {
	getHFDFulfillmentService,
	set3plLocationMetafields,
} from '../controllers/fulfillment-service-controller.js';
import { getSessionFromStorage } from '../session.js';
import type {
	BoaRouteRequest,
	BoaRouteResponse,
} from '../types/routes.types.js';
import type {
	GetAppSettingsResponse,
	SetAppSettingsBody,
} from '../types/settings-router.types.js';

export async function getAppSettings(
	req: BoaRouteRequest,
	res: BoaRouteResponse<GetAppSettingsResponse>
) {
	httpContext.set('logKey', 'get-app-settings');
	httpContext.set('subservice', 'get-app-settings');
	const session = await getSessionFromStorage(req, res);
	httpContext.set('logKey', session.shop);
	const settings = await getSettingsByDomainAndCourier(session.shop);
	const subscriptionPlan = SUBSCRIPTION_PLANS.PREMIUM;
	const response: GetAppSettingsResponse = {
		subscriptionPlan,
		deliveryCompany: COURIERS.HFD,
		sendDeliveryTrigger: settings.automaticMethod,
		expressShippingMethodName: settings?.expressDeliveryName ?? undefined,
		fulfillmentServiceToken: undefined,
		fulfillmentServiceClientId: undefined,
		fulfillmentServiceExpressToken: undefined,
		fulfillmentServiceExpressClientId: undefined,
	};
	if (subscriptionPlan === SUBSCRIPTION_PLANS.PREMIUM) {
		const fulfillmentService = await getHFDFulfillmentService(session);
		response.fulfillmentServiceToken =
			fulfillmentService?.location?.token?.value;
		response.fulfillmentServiceClientId =
			fulfillmentService?.location?.clientId?.value;
		response.fulfillmentServiceExpressToken =
			fulfillmentService?.location?.expressToken?.value;
		response.fulfillmentServiceExpressClientId =
			fulfillmentService?.location?.expressClientId?.value;
	}
	res.status(HTTP_CODES.SUCCESS).json(response);
}

export async function setAppSettings(
	req: BoaRouteRequest<SetAppSettingsBody>,
	res: BoaRouteResponse
) {
	httpContext.set('logKey', 'set-app-settings');
	httpContext.set('subservice', 'set-app-settings');
	const session = await getSessionFromStorage(req, res);
	httpContext.set('logKey', session.shop);
	await updateAppSettings(session.shop, req.body);
	const {
		fulfillmentServiceToken: token,
		fulfillmentServiceClientId: clientId,
		fulfillmentServiceExpressToken: expressToken,
		fulfillmentServiceExpressClientId: expressClientId,
	} = req.body;
	if ((token && clientId) || (expressToken && expressClientId)) {
		await set3plLocationMetafields(session, {
			token,
			clientId,
			expressToken,
			expressClientId,
		});
	}
	res.status(HTTP_CODES.SUCCESS).json({
		success: true,
		message: 'Settings were updated',
	});
}
