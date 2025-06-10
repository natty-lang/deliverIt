export type SendOrdersBulkBody = {
	orders: { id: string }[];
	shouldFulfill: boolean;
};
