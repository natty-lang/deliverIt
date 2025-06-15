import {
	COURIERS,
	HFD_DELIVERY_STATUSES,
	HFD_ORDER_METAFIELD,
	HFD_STATUSES_FOR_FULFILLMENT,
	HFD_STATUS_METAFIELD,
} from '../constants.js';
import { dd } from '../datadog.js';
import { graphql } from '../services/shopify/graphql/graphql.js';
import {
	ACCEPT_FULFILLMENT_ORDER,
	CREATE_FULFILLMENT,
	CREATE_FULFILLMENT_EVENT,
	UPDATE_FULFILLMENT_INFO,
} from '../services/shopify/graphql/mutations.js';
import { GET_FULFILLMENT_BY_ORDER_TAG } from '../services/shopify/graphql/queries.js';
import type { Session } from '../session.js';
import type { CreateDeliveryResponse } from '../types/couriers/index.js';
import type {
	FulfillmentByOrderTagQuery,
	FulfillmentByOrderTagQueryVariables,
	FulfillmentCreateMutation,
	FulfillmentCreateMutationVariables,
	FulfillmentEventCreateMutation,
	FulfillmentEventCreateMutationVariables,
	FulfillmentOrderAcceptFulfillmentRequestMutation,
	FulfillmentOrderAcceptFulfillmentRequestMutationVariables,
	FulfillmentTrackingInfoUpdateMutation,
	FulfillmentTrackingInfoUpdateMutationVariables,
	MetafieldsSetMutationVariables,
} from '../types/generated/admin/admin.generated.js';
import type { FulfillmentTrackingParams } from '../types/index.js';
import type {
	OrderShipmentMetafieldValue,
	OrderShipmentStatusMetafieldValue,
} from '../types/orders.types.js';
import {
	type FulfillmentEventStatus,
	FulfillmentOrderRequestStatus,
} from '../types/shopify.graphql.types.js';
import { config } from '../utils/config.js';
import { gidToRestId } from '../utils/gid-to-rest-id.js';
import { restIdToGid } from '../utils/rest-id-to-gid.js';
import { setMetafield } from './orders-controller.js';

export type FulfillmentInput = {
	fulfillmentOrderId: string;
	trackingNumber: string;
	trackingUrl: string;
	company: string;
};
export async function create(
	session: Session,
	fulfillment: FulfillmentInput,
	requestStatus: FulfillmentOrderRequestStatus
) {
	if (requestStatus === FulfillmentOrderRequestStatus.Submitted) {
		await acceptFulfillmentOrder(session, fulfillment.fulfillmentOrderId);
	}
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
	return graphql<FulfillmentCreateMutation>(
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

export async function createFulfillmentEvent(
	session: Session,
	fulfillmentEvent: {
		fulfillmentId: string;
		status: FulfillmentEventStatus;
		message: string;
	}
) {
	const createFulfillmentEventInput: FulfillmentEventCreateMutationVariables = {
		fulfillmentEvent: {
			fulfillmentId: fulfillmentEvent.fulfillmentId,
			status: fulfillmentEvent.status,
			message: fulfillmentEvent.message,
		},
	};
	return graphql<FulfillmentEventCreateMutation>(
		session,
		CREATE_FULFILLMENT_EVENT,
		createFulfillmentEventInput
	);
}

export async function getFulfillmentByOrderTag(
	session: Session,
	shippingNumber: string | number,
	{ statusCode, statusMessage }: { statusCode: number; statusMessage: string }
) {
	const getFulfillmentByFulfillmentOrderIdInput: FulfillmentByOrderTagQueryVariables =
		{
			input: `tag:${COURIERS.HFD}-${shippingNumber}`,
			shipmentNamespace: HFD_ORDER_METAFIELD.NAMESPACE,
			shipmentKey: HFD_ORDER_METAFIELD.KEY,
			statusesNamespace: HFD_STATUS_METAFIELD.namespace,
			statusesKey: HFD_STATUS_METAFIELD.key,
		};
	const response = await graphql<FulfillmentByOrderTagQuery>(
		session,
		GET_FULFILLMENT_BY_ORDER_TAG,
		getFulfillmentByFulfillmentOrderIdInput
	);
	const orders = response?.nodes;
	if (orders.length !== 1) {
		dd({
			message: `Order was found for order tag ${COURIERS.HFD}-${shippingNumber}: ${orders?.length}`,
			status: 'error',
		});
		return null;
	}
	const graphqlOrder = orders[0];
	const statuses = JSON.parse(
		graphqlOrder?.shipmentStatuses?.value ?? '[]'
	) as OrderShipmentStatusMetafieldValue;
	statuses.push(`${new Date().toISOString()} ${statusMessage}`);
	const metafieldData: MetafieldsSetMutationVariables = {
		metafields: [
			{
				...HFD_STATUS_METAFIELD,
				ownerId: graphqlOrder.id,
				value: JSON.stringify(statuses),
			},
		],
	};
	await setMetafield(session, metafieldData);
	const deliveryData = JSON.parse(
		graphqlOrder.shipmentData.value ?? '[]'
	) as OrderShipmentMetafieldValue;
	const fulfillmentOrder = deliveryData.find(
		(data) => Number(data.shippingNumber) === Number(shippingNumber)
	);
	if (!fulfillmentOrder) {
		dd({
			message: `Fulfillment order was not found for shipping number ${shippingNumber}`,
			status: 'error',
		});
		return null;
	}
	const fulfillments = graphqlOrder?.fulfillmentOrders?.nodes.find(
		(fulfillment) =>
			gidToRestId(fulfillment.id) === fulfillmentOrder.fulfillmentOrderId
	)?.fulfillments?.nodes;
	const shouldFulfill = HFD_STATUSES_FOR_FULFILLMENT.includes(statusCode);
	if (!fulfillments?.length && !shouldFulfill) {
		dd({
			message: `Fulfillment was not found for fulfillment order ${fulfillmentOrder.fulfillmentOrderId}`,
			status: 'error',
		});
		return null;
	}
	if (shouldFulfill) {
		const fulfillment = await create(
			session,
			{
				fulfillmentOrderId: restIdToGid(
					fulfillmentOrder.fulfillmentOrderId,
					'FulfillmentOrder'
				),
				trackingNumber: fulfillmentOrder.trackingNumber,
				trackingUrl: `${config('hfdTrackingBaseUrl')}/${
					fulfillmentOrder.trackingNumber
				}`,
				company: COURIERS.HFD,
			},
			FulfillmentOrderRequestStatus.Submitted
		);
		return fulfillment?.fulfillment?.id;
	}
	return fulfillments?.[0]?.id;
}

export function getFulfillmentEventStatus(
	statusCode: number
): FulfillmentEventStatus | null {
	const status = Object.entries(HFD_DELIVERY_STATUSES).find(([_, statuses]) =>
		statuses.includes(statusCode)
	);
	return status ? (status[0] as FulfillmentEventStatus) : null;
}

export async function acceptFulfillmentOrder(
	session: Session,
	fulfillmentOrderId: string
) {
	const fulfillmentOrderInput: FulfillmentOrderAcceptFulfillmentRequestMutationVariables =
		{
			id: fulfillmentOrderId,
		};
	return graphql<FulfillmentOrderAcceptFulfillmentRequestMutation>(
		session,
		ACCEPT_FULFILLMENT_ORDER,
		fulfillmentOrderInput
	);
}
