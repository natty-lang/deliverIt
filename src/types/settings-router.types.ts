import type { AutomaticMethod, Courier } from '@prisma/client';
import type { SUBSCRIPTION_PLANS } from '../constants.js';

export type GetAppSettingsResponse = {
	deliveryCompany?: Courier;
	sendDeliveryTrigger?: AutomaticMethod;
	expressShippingMethodName?: string;
	subscriptionPlan: (typeof SUBSCRIPTION_PLANS)[keyof typeof SUBSCRIPTION_PLANS];
	fulfillmentServiceClientId?: string;
	fulfillmentServiceToken?: string;
	fulfillmentServiceExpressToken?: string;
	fulfillmentServiceExpressClientId?: string;
};

export type SetAppSettingsBody = {
	deliveryCompany: Courier;
	sendDeliveryTrigger?: AutomaticMethod;
	expressShippingMethodName?: string;
	fulfillmentServiceClientId?: string;
	fulfillmentServiceToken?: string;
	fulfillmentServiceExpressToken?: string;
	fulfillmentServiceExpressClientId?: string;
};
