export type CreateDeliveryRequest = {
	orderId: string;
	fulfillmentOrderId: string;
	locationId: string;
	deliveryType: number;
	cargoType: number;
	packages: number;
	remarks: string;
	pickupPointId?: number;
	receiver: {
		name: string;
		phone: string;
		address1: string;
		address2: string;
		postalCode: string;
		city: string;
		email: string;
	};
};
export type CreateDeliveryResponse = {
	shippingNumber: number | string;
	trackingNumber: number | string;
	trackingUrl: string;
};

export type GetShippingLabelRequest = {
	shippingNumber: number | string;
};
export type GetShippingLabelResponse = unknown;

export type CancelDeliveryRequest = unknown;
export type CancelDeliveryResponse = unknown;

export type UpdateDeliveryRequest = unknown;
export type UpdateDeliveryResponse = unknown;
