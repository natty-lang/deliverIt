import type { COURIERS, SUBSCRIPTION_PLANS } from '../constants.js';

export type AppSettings = {
	deliveryCompany: (typeof COURIERS)[keyof typeof COURIERS];
	sendDeliveryTrigger: AutomaticMethod;
	expressShippingMethodName?: string;
	subscriptionPlan: (typeof SUBSCRIPTION_PLANS)[keyof typeof SUBSCRIPTION_PLANS];
	fulfillmentServiceToken?: string;
	fulfillmentServiceClientId?: string;
	fulfillmentServiceExpressToken?: string;
	fulfillmentServiceExpressClientId?: string;
};

export type AutomaticMethod =
	| 'ORDER_CREATED'
	| 'FULFILLMENT_CREATED'
	| 'DELAYED'
	| 'MANUAL';
