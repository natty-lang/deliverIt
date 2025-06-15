// API Version 2024-10
import type {
	CurrencyCode,
	FulfillmentOriginAddress,
	MoneyBag,
	OrderTransactionKind,
	OrderTransactionStatus,
	PaymentDetails,
} from './shopify.graphql.types.js';
import type { ConvertKeysToSnakeCase } from './utils.types.js';

// Add more to this list
export type ShopifyEntities =
	| 'Product'
	| 'ProductVariant'
	| 'Order'
	| 'LineItem'
	| 'FulfillmentOrder'
	| 'Customer'
	| 'Location'
	| 'Company';

// General
export type Address = {
	first_name: string;
	last_name: string;
	address1: string;
	address2: string;
	country_code: string;
	phone: string;
	city: string;
	zip: string;
	province: string | null;
	country: string;
	company: string | null;
	latitude: number | null;
	longitude: number | null;
	name: string;
	province_code: string | null;
};

export type IP = `${number}.${number}.${number}.${number}`;

export type Email = `${string}@${string}.${string}`;

// Order
export type Order = {
	id: number;
	admin_graphql_api_id: string;
	app_id: number | null;
	browser_ip: IP;
	buyer_accepts_marketing: boolean;
	cancel_reason: string | null; // TODO
	cancelled_at: string | null;
	cart_token: string;
	checkout_id: number;
	checkout_token: string;
	client_details: OrderClientDetails;
	closed_at: string;
	company: string | null;
	confirmation_number: string;
	confirmed: boolean;
	contact_email: Email;
	created_at: string;
	currency: CurrencyCode;
	current_subtotal_price: string;
	current_subtotal_price_set: ConvertKeysToSnakeCase<MoneyBag>;
	current_total_additional_fees_set: null; // TODO
	current_total_discounts: string;
	current_total_discounts_set: ConvertKeysToSnakeCase<MoneyBag>;
	current_total_duties_set: null; // TODO
	current_total_price: string;
	current_total_price_set: ConvertKeysToSnakeCase<MoneyBag>;
	current_total_tax: string;
	current_total_tax_set: ConvertKeysToSnakeCase<MoneyBag>;
	customer_locale: string; // TODO
	device_id: null; // TODO
	discount_codes: []; // TODO
	email: Email;
	estimated_taxes: boolean;
	financial_status: string; // TODO
	landing_site: string;
	landing_site_ref: string | null;
	location_id: number | null; // TODO
	merchant_of_record_app_id: number | null; // TODO
	name: string;
	note: string;
	note_attributes: []; // TODO
	number: number;
	order_number: number;
	order_status_url: string;
	original_total_additional_fees_set: null;
	original_total_duties_set: null;
	payment_gateway_names: string[];
	phone: string | null;
	po_number: number | null;
	presentment_currency: CurrencyCode;
	processed_at: string;
	reference: string;
	referring_site: string;
	source_identifier: string;
	source_name: string; // TODO
	source_url: null; // TODO
	subtotal_price: string;
	subtotal_price_set: ConvertKeysToSnakeCase<MoneyBag>;
	tags: string;
	tax_exempt: boolean;
	tax_lines: TaxLine[];
	taxes_included: boolean;
	test: boolean;
	token: string;
	total_discounts: string;
	total_discounts_set: ConvertKeysToSnakeCase<MoneyBag>;
	total_line_items: string;
	total_line_items_set: ConvertKeysToSnakeCase<MoneyBag>;
	total_outstanding: string;
	total_price_items: string;
	total_price_items_set: ConvertKeysToSnakeCase<MoneyBag>;
	total_shipping_price_set: ConvertKeysToSnakeCase<MoneyBag>;
	total_tax_items: string;
	total_tax_items_set: ConvertKeysToSnakeCase<MoneyBag>;
	total_tip_received: string;
	total_weight: number;
	updated_at: string;
	user_id: number | null;
	billing_address: Address;
	customer: Customer;
	discount_applications: []; // TODO
	fulfillments: Fulfillment[];
	line_items: LineItem[];
	payment_terms: null; // TODO
	total_price: string;
	refunds: Refund[];
	shipping_address: Address;
	shipping_lines: ShippingLine[];
};

export type OrderClientDetails = {
	accept_language: string; // TODO
	browser_height: null; // TODO
	browser_ip: IP;
	browser_width: null; // TODO
	session_hash: null; // TODO
	user_agent: string;
};

export type TaxLine = {
	price: string;
	rate: number;
	title: string;
	price_set: ConvertKeysToSnakeCase<MoneyBag>;
	channel_liable: boolean;
};

export type DiscountAllocation = {
	amount: string;
};

export type ShippingLine = {
	title: string;
	carrier_identifier: string;
	code: string;
	discounted_price: string;
	discounted_price_set: ConvertKeysToSnakeCase<MoneyBag>;
	phone: string | null;
	price: string;
	price_set: ConvertKeysToSnakeCase<MoneyBag>;
	requested_fulfillment_service_id: null; // TODO
	source: string; // TODO
	tax_lines: TaxLine[];
	discount_allocations: DiscountAllocation[];
};

export type LineItem = {
	id: number;
	admin_graphql_api_id: string;
	attributed_staffs: []; // TODO
	fulfillable_quantity: number;
	fulfillment_service: string;
	fulfillment_status: string | null; // TODO
	gift_card: boolean;
	grams: number;
	name: string;
	price: string;
	price_set: ConvertKeysToSnakeCase<MoneyBag>;
	product_exists: boolean;
	product_id: number;
	properties: LineItemProperty[];
	quantity: number;
	requires_shipping: boolean;
	sku: string;
	taxable: boolean;
	title: string;
	total_discount: string;
	total_discount_set: ConvertKeysToSnakeCase<MoneyBag>;
	variant_id: number;
	variant_title: string;
	variant_inventory_management: string; // TODO
	vendor: string;
	tax_lines: TaxLine[];
	duties: []; // TODO
	discount_allocations: DiscountAllocation[];
};

export type LineItemProperty = {
	name: string;
	value: string;
};

// Customer
export type Customer = {
	id: string;
	first_name: string;
	last_name: string;
	address: Address[];
};

// Fulfillment
export type Fulfillment = {
	id: number;
	order_id: number;
	status: string;
	created_at: string;
	service: string;
	updated_at: string;
	tracking_company: string | null;
	shipment_status: string | null; // TODO
	location_id: number;
	origin_address: ConvertKeysToSnakeCase<FulfillmentOriginAddress>;
	email: string;
	destination: Address;
	line_items: LineItem[];
	tracking_number: string | null;
	tracking_numbers: string[];
	tracking_url: string | null;
	tracking_urls: string[];
	receipt: Record<string, never> | { gift_cards: GiftCardReceipt[] };
	name: string;
	admin_graphql_api_id: string;
};
export type GiftCardReceipt = {
	id: number;
	line_item_id: number;
	masked_code: string;
};
// Refund
export type Refund = object; // TODO

// Product

// Transaction
export type OrderTransaction = {
	id: number;
	order_id: number;
	kind: `${Lowercase<OrderTransactionKind>}`;
	gateway: string;
	status: `${Lowercase<OrderTransactionStatus>}`;
	message: string;
	created_at: string;
	test: boolean;
	authorization: string;
	location_id: number | null;
	user_id: number | null;
	parent_id: number | null;
	processed_at: string;
	device_id: number | null;
	error_code: string | null;
	source_name: string;
	payment_details: ConvertKeysToSnakeCase<PaymentDetails>;
	receipt: string;
	amount: string;
	currency: CurrencyCode;
	payment_id: string;
	total_unsettled_set: ConvertKeysToSnakeCase<MoneyBag>;
	manual_payment_gateway: boolean;
	admin_graphql_api_id: string;
};

export type AppSubscription = {
	admin_graphql_api_id: string;
	name: string;
	status: string;
	admin_graphql_api_shop_id: string;
	created_at: string;
	updated_at: string;
};

export type OrderEdit = {
	order_edit: {
		app_id: number;
		created_at: string;
		committed_at: string;
		notify_customer: boolean;
		order_id: number;
		staff_note: string;
		user_id: number;
		line_items: {
			additions: { id: number; delta: number }[]; // LineItem id, delta is quantity
			removals: { id: number; delta: number }[];
		};
		discounts: {
			line_item: {
				additions: { id: number; delta: number }[];
				removals: { id: number; delta: number }[];
			};
		};
		shipping_lines: {
			additions: { id: number; delta: number }[];
			removals: { id: number; delta: number }[];
		};
	};
};

export type FulfillmentOrderCreated = {
	fulfillment_order: {
		id: string;
		status: 'open' | 'closed';
	};
};

export type FulfillmentOrderCancellation = {
	fulfillment_order: {
		id: string;
		status: 'closed';
	};
	replacement_fulfillment_order: {
		id: string;
		status: 'open';
	};
};

export type FulfillmentOrderFulfillmentRequested = {
	original_fulfillment_order: {
		id: string;
		status: 'in_progress' | string; // TODO
		request_status: 'submitted' | string; // TODO
	};
	submitted_fulfillment_order: {
		id: string;
		status: 'in_progress' | string;
		request_status: 'submitted' | string;
	};
	unsubmitted_fulfillment_order: {
		id: string;
		status: 'in_progress' | string;
		request_status: 'submitted' | string;
	};
	fulfillment_order_merchant_request: {
		id: string;
		message: string;
	};
};

export type FulfillmentOrderMoved = {
	original_fulfillment_order: {
		// Original fulfillment order
		id: string;
		status: string;
		assigned_location_id: string;
	};
	moved_fulfillment_order: {
		// New fulfillment order
		id: string;
		status: string;
		assigned_location_id: string;
	};
	destination_location_id: string; // New location id
	fulfillment_order_line_items_requested: {
		id: string;
		quantity: number;
	}[];
	source_location: {
		// Original location id
		id: string;
	};
};
