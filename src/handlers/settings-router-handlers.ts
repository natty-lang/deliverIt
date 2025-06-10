import httpContext from 'express-http-context';
import { COURIERS, HTTP_CODES, SUBSCRIPTION_PLANS } from '../constants.js';
import {
	getSettingsByDomainAndCourier,
	updateAppSettings,
} from '../controllers/app-controller.js';
import { getAppBillingData } from '../controllers/billing-controller.js';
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
	const appData = await getAppBillingData(session);
	const subscription =
		(appData.appSubscriptions[0]
			?.name as (typeof SUBSCRIPTION_PLANS)[keyof typeof SUBSCRIPTION_PLANS]) ||
		SUBSCRIPTION_PLANS.BASIC;
	const settings = await getSettingsByDomainAndCourier(session.shop);
	res.status(HTTP_CODES.SUCCESS).json({
		subscriptionPlan: subscription,
		deliveryCompany: COURIERS.HFD,
		sendDeliveryTrigger: settings?.automaticMethod,
		expressShippingMethodName: settings?.expressDeliveryName ?? undefined,
	});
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
	res.status(HTTP_CODES.SUCCESS).json({
		success: true,
		message: 'Settings were updated',
	});
}
