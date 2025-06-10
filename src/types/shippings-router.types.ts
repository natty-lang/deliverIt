export type GetHFDShippingLabelParams = {
	shippingNumber: string;
	fulfillmentOrderId: string;
};

export type GetHFDShippingLabelQuery = {
	shop: string;
	hmac: string;
	timestamp: string;
	session: string;
	host: string;
	id_token: string;
};
