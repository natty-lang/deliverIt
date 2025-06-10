import type { CreateDeliveryRequest } from './couriers/index.js';

export type SendOrdersBulkBody = {
	orders: { id: string }[];
	shouldFulfill: boolean;
};

export type SendSingleOrderBody = {
	shipmentData: CreateDeliveryRequest;
	shouldFulfill: boolean;
};
