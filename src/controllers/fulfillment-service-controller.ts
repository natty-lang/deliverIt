import {
	HFD_FULFILLMENT_SERVICE_HANDLE,
	HFD_METAFIELD,
	HFD_ORDER_METAFIELD,
	SUBSCRIPTION_PLANS,
} from '../constants.js';
import { dd } from '../datadog.js';
import {
	CREATE_FULFILLMENT_SERVICE,
	DELETE_FULFILLMENT_SERVICE,
	GET_FULFILLMENT_ORDER_DETAILS,
	GET_FULFILLMENT_SERVICE,
	REQUEST_TO_FULFILL_3PL_FULFILLMENT_ORDER,
	UPDATE_FULFILLMENT_SERVICE,
	graphql,
} from '../services/shopify/graphql/index.js';
import { type Session, getOfflineSessionFromStorage } from '../session.js';
import type {
	FulfillmentOrderShowQuery,
	FulfillmentOrderShowQueryVariables,
	FulfillmentOrderSubmitFulfillmentRequestMutation,
	FulfillmentOrderSubmitFulfillmentRequestMutationVariables,
	FulfillmentServiceCreateMutation,
	FulfillmentServiceCreateMutationVariables,
	FulfillmentServiceDeleteMutation,
	FulfillmentServiceDeleteMutationVariables,
	FulfillmentServiceUpdateMutation,
	FulfillmentServiceUpdateMutationVariables,
	ShopFulfillmentServicesQuery,
} from '../types/generated/admin/admin.generated.js';
import { config } from '../utils/config.js';
import { checkAppSubscription } from '../utils/subscription-check.js';
import { getSettingsByDomainAndCourier } from './app-controller.js';
import { sendToHfd } from './fulfillment-orders-controller.js';

export async function deleteFulfillmentService(
	session: Session,
	fulfillmentServiceId: string
) {
	const deleteFulfillmentServiceInput: FulfillmentServiceDeleteMutationVariables =
		{
			id: fulfillmentServiceId,
		};
	await graphql<FulfillmentServiceDeleteMutation>(
		session,
		DELETE_FULFILLMENT_SERVICE,
		deleteFulfillmentServiceInput
	);
}

export async function getHFDFulfillmentService(session: Session) {
	const fulfillmentServices = await graphql<ShopFulfillmentServicesQuery>(
		session,
		GET_FULFILLMENT_SERVICE
	);
	return fulfillmentServices.fulfillmentServices.find(
		(fs) => fs.handle === HFD_FULFILLMENT_SERVICE_HANDLE
	);
}

export async function updateLocation(shop: string) {
	const session = await getOfflineSessionFromStorage(shop);
	const location = await getHFDFulfillmentService(session);
	if (!location?.id) {
		dd({
			message: 'No location found',
			status: 'error',
		});
		return;
	}
	await updateFulfillmentService(session, location.id);
}

export async function updateFulfillmentService(
	session: Session,
	fulfillmentServiceId: string
) {
	const updateFulfillmentServiceInput: FulfillmentServiceUpdateMutationVariables =
		{
			id: fulfillmentServiceId,
			callbackUrl: `${config('appUrl')}/api/fulfillment-service/`,
		};
	await graphql<FulfillmentServiceUpdateMutation>(
		session,
		UPDATE_FULFILLMENT_SERVICE,
		updateFulfillmentServiceInput
	);
}

export async function setLocationForFulfillments(
	session: Session,
	isPremium: boolean
) {
	const hfdFulfillmentService = await getHFDFulfillmentService(session);

	if (hfdFulfillmentService) {
		if (!isPremium) {
			await deleteFulfillmentService(session, hfdFulfillmentService.id);
		}
		return;
	}

	if (!isPremium) {
		return;
	}
	const createFulfillmentServiceInput: FulfillmentServiceCreateMutationVariables =
		{
			name: HFD_FULFILLMENT_SERVICE_HANDLE,
			callbackUrl: `${config('appUrl')}/api/fulfillment-service/`,
		};

	await graphql<FulfillmentServiceCreateMutation>(
		session,
		CREATE_FULFILLMENT_SERVICE,
		createFulfillmentServiceInput
	);
}

export async function send3PLFulfillmentOrder(
	domain: string,
	fulfillmentOrderId: string
) {
	const session = await getOfflineSessionFromStorage(domain);
	const hasRequiredSubscription = await checkAppSubscription(
		session,
		SUBSCRIPTION_PLANS.PREMIUM
	);
	if (!hasRequiredSubscription) {
		dd({
			message: 'Shop does not have premium plan subscription',
		});
		return;
	}
	const settings = await getSettingsByDomainAndCourier(domain);
	if (settings.automaticMethod !== 'ORDER_CREATED') {
		return;
	}

	const getFulfillmentOrderInput: FulfillmentOrderShowQueryVariables = {
		id: fulfillmentOrderId,
		tokenNamespace: HFD_METAFIELD.TOKEN_NAMESPACE,
		tokenKey: HFD_METAFIELD.TOKEN_KEY,
		clientIdNamespace: HFD_METAFIELD.CLIENT_ID_NAMESPACE,
		clientIdKey: HFD_METAFIELD.CLIENT_ID_KEY,
		shipmentKey: HFD_ORDER_METAFIELD.KEY,
	};
	const graphqlFulfillmentOrder = await graphql<FulfillmentOrderShowQuery>(
		session,
		GET_FULFILLMENT_ORDER_DETAILS,
		getFulfillmentOrderInput
	);
	await sendToHfd(
		session,
		{
			fulfillmentOrder: graphqlFulfillmentOrder,
			graphqlOrder: graphqlFulfillmentOrder.order,
		},
		false
	);
}

export async function requestToFulfill3PLFulfillmentOrder(
	domain: string,
	fulfillmentOrderId: string
) {
	const session = await getOfflineSessionFromStorage(domain);
	const hasRequiredSubscription = await checkAppSubscription(
		session,
		SUBSCRIPTION_PLANS.PREMIUM
	);
	if (!hasRequiredSubscription) {
		dd({
			message: 'Shop does not have premium plan subscription',
			status: 'error',
		});
		return;
	}
	const fulfillFulfillmentOrderInput: FulfillmentOrderSubmitFulfillmentRequestMutationVariables =
		{
			id: fulfillmentOrderId,
		};
	await graphql<FulfillmentOrderSubmitFulfillmentRequestMutation>(
		session,
		REQUEST_TO_FULFILL_3PL_FULFILLMENT_ORDER,
		fulfillFulfillmentOrderInput
	);
}
