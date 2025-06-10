import type { FulfillmentEventStatus } from './types/shopify.graphql.types.js';

export const HTTP_CODES = {
	ERROR: 500,
	NOT_FOUND: 404,
	UNAUTHORIZED: 401,
	BAD_REQUEST: 400,
	CREATED: 201,
	SUCCESS: 200,
	PRECONDITION: 412,
} as const;

export const HFD_FULFILLMENT_SERVICE_HANDLE = 'hfd-deliverit';

export const SUBSCRIPTION_PLANS = {
	PREMIUM: 'premium',
	ADVANCED: 'advanced',
	BASIC: 'basic',
} as const;

export const COURIERS = {
	HFD: 'HFD',
} as const;

export const HFD_METAFIELD = {
	TOKEN_NAMESPACE: 'boa_hfd',
	TOKEN_KEY: 'token',
	CLIENT_ID_NAMESPACE: 'boa_hfd',
	CLIENT_ID_KEY: 'client_id',
} as const;

export const HFD_ORDER_METAFIELD = {
	NAMESPACE: 'boa_hfd',
	KEY: 'shipments_data',
	TYPE: 'json',
} as const;

export const HFD_STATUS_METAFIELD = {
	namespace: 'boa_hfd',
	key: 'shipments_statuses',
	type: 'json',
} as const;

export const HFD_DELIVERY_STATUSES: Record<FulfillmentEventStatus, number[]> = {
	CONFIRMED: [1, 4, 5, 6, 7, 8, 9, 10, 15, 19, 21, 23, 425, 423],
	DELAYED: [2, 3, 55, 56, 57, 76, 81, 444],
	IN_TRANSIT: [11, 22, 24, 25, 26, 29, 35, 45],
	READY_FOR_PICKUP: [12, 33, 43, 429],
	FAILURE: [14, 59, 60, 61, 67, 70, 114, 131, 320, 590],
	OUT_FOR_DELIVERY: [27, 28],
	ATTEMPTED_DELIVERY: [30, 31, 32, 58, 62, 63, 64, 65, 66, 68, 69],
	DELIVERED: [90, 310],
	LABEL_PRINTED: [],
	LABEL_PURCHASED: [],
};
export const HFD_STATUSES_FOR_FULFILLMENT = [27, 28];
