import { graphql } from '../services/shopify/graphql/graphql.js';
import {
	CREATE_FULFILLMENT,
	UPDATE_FULFILLMENT_INFO,
} from '../services/shopify/graphql/mutations.js';
import type { Session } from '../session.js';
import type { CreateDeliveryResponse } from '../types/couriers/index.js';
import type {
	FulfillmentCreateMutation,
	FulfillmentCreateMutationVariables,
	FulfillmentTrackingInfoUpdateMutation,
	FulfillmentTrackingInfoUpdateMutationVariables,
} from '../types/generated/admin/admin.generated.js';
import type { FulfillmentTrackingParams } from '../types/index.js';

export type FulfillmentInput = {
	fulfillmentOrderId: string;
	trackingNumber: string;
	trackingUrl: string;
	company: string;
};
export async function create(session: Session, fulfillment: FulfillmentInput) {
	const createFulfillmentInput: FulfillmentCreateMutationVariables = {
		fulfillment: {
			lineItemsByFulfillmentOrder: [
				{
					fulfillmentOrderId: fulfillment.fulfillmentOrderId,
					fulfillmentOrderLineItems: [],
				},
			],
			notifyCustomer: true,
			trackingInfo: {
				company: fulfillment.company,
				number: fulfillment.trackingNumber,
				url: fulfillment.trackingUrl,
			},
		},
	};
	const createFulfillmentResponse = await graphql<FulfillmentCreateMutation>(
		session,
		CREATE_FULFILLMENT,
		createFulfillmentInput
	);
}

export async function updateTrackingInfo(
	session: Session,
	{ fulfillmentId, company }: FulfillmentTrackingParams,
	trackingInfo: CreateDeliveryResponse
) {
	const trackingInfoInput: FulfillmentTrackingInfoUpdateMutationVariables = {
		fulfillmentId: fulfillmentId,
		trackingInfoInput: {
			company: company,
			number: trackingInfo.trackingNumber.toString(),
			url: trackingInfo.trackingUrl,
		},
		notifyCustomer: true,
	};
	return graphql<FulfillmentTrackingInfoUpdateMutation>(
		session,
		UPDATE_FULFILLMENT_INFO,
		trackingInfoInput
	);
}
