export type HFDBaseResponse = {
	shipmentNumber: number;
	referenceNumber1: string;
	referenceNumber2: string;
	deliveryLine: number;
	deliveryArea: number;
	errorCode: string;
	errorMessage: string;
	existingShipmentNumber: number;
};

export type HFDErrorResponse = HFDBaseResponse & {
	errorCode: string;
	errorMessage: string;
};

export type HFDSuccessResponse = HFDBaseResponse & {
	randNumber: string;
	errorCode: '0';
	errorMessage: '';
	sortingCode: number;
	pickUpCode: number;
};

export type HFDCreateDeliveryRequest = {
	stageCode?: number;
	cargoTypeHazor?: number;
	packsHazor?: number;
	pudoCodeDestination?: number;
	autoBindPudo?: string;
	productsPrice?: number;
	productPriceCurrency?: string;
	shipmentWeight?: number;
	govina?: {
		code?: number;
		sum?: number;
		date?: string;
		remarks?: string;
	};
};

export type HFDCreateDeliveryResponse = HFDErrorResponse | HFDSuccessResponse;

export type HFDGetShippingLabelResponse = {
	labelUrl: string;
	errorCode: string;
	errorMessage: string;
};

export type HFDCancelDeliveryRequest = {
	shipmentNumber: number;
	reason: string;
};

export type HFDCancelDeliveryResponse = {
	status: string;
	status_kod: string;
	status_desc: string;
	mishloah: string;
	random: string;
};

export type HFDDeliveryRequest = {
	orderId: string;
	token: string;
	clientNumber: number;
	deliveryType: number;
	cargoType: number;
	packages: number;
	remarks?: string;
	pickupPointId?: number;
	receiver: {
		name: string;
		phone: string;
		address1: string;
		address2: string;
		city: string;
		email: string;
	};
};
