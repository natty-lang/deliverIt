export type SendFlowOrderBody = {
	shop_id: string;
	shopify_domain: string;
	action_run_id: string;
	action_definition_id: string;
	handle: string;
	properties: {
		order_id: string;
	};
};
