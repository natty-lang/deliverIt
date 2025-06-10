import { graphql } from '../services/shopify/graphql/graphql.js';
import { CREATE_FULFILLMENT } from '../services/shopify/graphql/mutations.js';
import type { Session } from '../session.js';
import type {
	FulfillmentCreateMutation,
	FulfillmentCreateMutationVariables,
} from '../types/generated/admin/admin.generated.js';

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
