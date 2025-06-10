export type HFDStatusUpdateParams = {
	domain: string;
};
export type HFDStatusUpdateBody = {
	shipmentId: number;
	mainCustomerId: number;
	customerId: number;
	reference1: string;
	reference2: string;
	randomNum: string;
	recipientName: string;
	consigneePhone: string;
	driverId: number;
	driverName: string;
	driverPhone: string;
	pudoDestinationCode: number;
	pudoDestinationDesc: string;
	pudoDestinationAddress: string;
	pudoDestinationRemarks: string;
	lockerCode: string;
	setMiyun: number;
	IsShipDelivered: string;
	IsShipCanceled: string;
	dueDate: string;
	statusCode: number;
	statusDesc: string;
	statusDate: string;
};
