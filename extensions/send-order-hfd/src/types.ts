export type OrderShipmentMetafieldValue = {
	fulfillmentOrderId: number;
	shippingNumber: string;
	trackingNumber: string;
	locationId: number;
};

export type GetOrderQuery = {
	result?: {
		id: string;
		name: string;
		customer?: {
			id: string;
			firstName: string;
			lastName: string;
		} | null;
		shippingLine?: {
			title: string;
		} | null;
		shippingAddress?: {
			firstName: string;
			lastName: string;
			address1: string;
			address2: string;
			city: string;
			phone: string;
			country: string;
			zip: string;
			company: string;
		} | null;
		fulfillmentOrders: {
			nodes: FulfillmentOrder[];
		};
		shipmentData?: {
			value: string;
		} | null;
	} | null;
};

export type FulfillmentOrder = {
	id: string;
	status: string;
	assignedLocation: {
		location: {
			name?: string;
		};
	};
};

export type SelectedFulfillment = {
	id: string;
	status: string;
	name: string;
};

export type UseSendToHFDProps = {
	selectedFulfillment: { id: string } | null;
	selectedPackageNumber: string;
	selectedShippingType: '35' | '50';
	addressRemarks: string;
	pickupPointNumber: string;
	fetchOrder: () => Promise<void>;
};

export type UseSendToHFDResult = {
	isLoading: boolean;
	error: string | null;
	orderSent: boolean;
	sendToHFD: (shouldFulfill: boolean) => Promise<void>;
};

export type FulfillmentButtonProps = {
	selectedFulfillment: { status: string };
	sendToHFD: (shouldFulfill: boolean) => void;
};
export type FulfillmentOrderProps = {
	fulfillmentOrders: { nodes: FulfillmentOrder[] };
	selected: { id: string; name: string; status: string };
	onChange: (value: string) => void;
};

export type PrintButtonProps = {
	shippingNumber: string;
	fulfillmentOrderId: string;
};

export type ShippingTypeProps = {
	selectedShippingType: '35' | '50';
	setSelectedShippingType: (value: '35' | '50') => void;
	addressRemarks: string;
	setAddressRemarks: (value: string) => void;
	pickupPointNumber: string;
	setPickupPointNumber: (value: string) => void;
	selectedPackageNumber: string;
	setSelectedPackageNumber: (value: string) => void;
};

export type UseOrderResult = {
	order: GetOrderQuery['result'] | null;
	selectedFulfillment: {
		id: string;
		status: string;
		name: string;
	} | null;
	setSelectedFulfillment: (fulfillment: SelectedFulfillment | null) => void;
	shipmentData: OrderShipmentMetafieldValue | null;
	loading: boolean;
	error: string | null;
	fetchOrder: () => Promise<void>;
};
