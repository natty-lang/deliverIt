import type { COURIERS } from '../constants.js';
import type { CreateDeliveryRequest } from './couriers/index.js';

export type SendOrdersBulkBody = {
	orders: { id: string }[];
	shouldFulfill: boolean;
};

export type SendOrdersParams = {
	company: (typeof COURIERS)[keyof typeof COURIERS];
};

export type SendSingleOrderBody = {
	shipmentData: CreateDeliveryRequest;
	shouldFulfill: boolean;
};
