export interface BaseCourierRequest {
	token: string;
}

export type CreateDeliveryRequest = {
	fulfillmentOrderId: string;
	shippingType: number;
	packages: number;
	remarks: string;
	pickupPointId?: string;
};

export type CreateDeliveryResponse = {
	shippingNumber: number | string;
	trackingNumber: number | string;
	trackingUrl: string;
};

export type GetShippingLabelRequest = {
	shippingNumber: string;
	token: string;
};

export type GetShippingLabelResponse = {
	labelUrl: string;
};

export type ShippingLabelSuccessResponse = { success: true; data: Buffer };
export type ShippingLabelFailedResponse = {
	success: false;
	error: { message: string; code?: string };
};
export type ShippingLabelResponse =
	| ShippingLabelSuccessResponse
	| ShippingLabelFailedResponse;

export type CancelDeliveryRequest = BaseCourierRequest & {
	trackingNumber: string;
};

export type CancelDeliveryResponse = {
	success: boolean;
	trackingNumber: string;
};

export type UpdateDeliveryRequest = BaseCourierRequest & {
	fulfillmentOrderId: string;
	shippingType: number;
	packages: number;
	remarks: string;
	trackingNumber: string;
};
