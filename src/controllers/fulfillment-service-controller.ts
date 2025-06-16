import {
	HFD_FULFILLMENT_SERVICE_HANDLE,
	HFD_LOCATION_METAFIELDS_DEFINITIONS,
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
	SET_METAFIELD,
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
	MetafieldsSetMutation,
	MetafieldsSetMutationVariables,
	ShopFulfillmentServicesQuery,
	ShopFulfillmentServicesQueryVariables,
} from '../types/generated/admin/admin.generated.js';
import type { MetafieldsSetInput } from '../types/shopify.graphql.types.js';
import { checkAppSubscription, config } from '../utils/index.js';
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
	const fulfillmentServiceInput: ShopFulfillmentServicesQueryVariables = {
		tokenNamespace: HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_TOKEN.namespace,
		tokenKey: HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_TOKEN.key,
		clientIdNamespace:
			HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_CLIENT_ID.namespace,
		clientIdKey: HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_CLIENT_ID.key,
		expressToken: HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_EXPRESS_TOKEN.key,
		expressClientId:
			HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_EXPRESS_CLIENT_ID.key,
	};
	const fulfillmentServices = await graphql<ShopFulfillmentServicesQuery>(
		session,
		GET_FULFILLMENT_SERVICE,
		fulfillmentServiceInput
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

	const getFulfillmentOrderInput: FulfillmentOrderShowQueryVariables = {
		id: fulfillmentOrderId,
		tokenNamespace: HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_TOKEN.namespace,
		tokenKey: HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_TOKEN.key,
		clientIdNamespace:
			HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_CLIENT_ID.namespace,
		clientIdKey: HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_CLIENT_ID.key,
		shipmentKey: HFD_ORDER_METAFIELD.KEY,
		expressDeliveryToken:
			HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_EXPRESS_TOKEN.key,
		expressDeliveryClientId:
			HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_EXPRESS_CLIENT_ID.key,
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

	const shouldRequest = await is3plFulfillmentOrder(
		session,
		fulfillmentOrderId
	);
	if (!shouldRequest) {
		dd({
			message: 'Fulfillment order is not assigned to 3PL fulfillment service',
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

export async function set3plLocationMetafields(
	session: Session,
	{
		token,
		clientId,
		expressToken,
		expressClientId,
	}: {
		token?: string;
		clientId?: string;
		expressToken?: string;
		expressClientId?: string;
	}
) {
	const service = await getHFDFulfillmentService(session);
	if (!service) {
		return;
	}

	const metafields: MetafieldsSetInput[] = [];
	if (token && clientId) {
		metafields.push({
			namespace: HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_TOKEN.namespace,
			key: HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_TOKEN.key,
			value: token,
			ownerId: service.location.id,
		});
		metafields.push({
			namespace: HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_CLIENT_ID.namespace,
			key: HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_CLIENT_ID.key,
			value: clientId,
			ownerId: service.location.id,
		});
	}
	if (expressToken && expressClientId) {
		metafields.push({
			namespace:
				HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_EXPRESS_TOKEN.namespace,
			key: HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_EXPRESS_TOKEN.key,
			value: expressToken,
			ownerId: service.location.id,
		});
		metafields.push({
			namespace:
				HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_EXPRESS_CLIENT_ID.namespace,
			key: HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_EXPRESS_CLIENT_ID.key,
			value: expressClientId,
			ownerId: service.location.id,
		});
	}
	const setLocationMetafieldsInput: MetafieldsSetMutationVariables = {
		metafields,
	};
	await graphql<MetafieldsSetMutation>(
		session,
		SET_METAFIELD,
		setLocationMetafieldsInput
	);
}

export async function is3plFulfillmentOrder(
	session: Session,
	fulfillmentOrderId: string
) {
	const fulfillmentService = await getHFDFulfillmentService(session);
	if (!fulfillmentService) {
		dd({
			message: 'No fulfillment service found',
			status: 'error',
		});
		return;
	}
	const fulfillmentOrderInput: FulfillmentOrderShowQueryVariables = {
		id: fulfillmentOrderId,
		tokenNamespace: HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_TOKEN.namespace,
		tokenKey: HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_TOKEN.key,
		clientIdNamespace:
			HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_CLIENT_ID.namespace,
		clientIdKey: HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_CLIENT_ID.key,
		expressDeliveryToken:
			HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_EXPRESS_TOKEN.key,
		expressDeliveryClientId:
			HFD_LOCATION_METAFIELDS_DEFINITIONS.HFD_EXPRESS_CLIENT_ID.key,
	};
	const fulfillmentOrder = await graphql<FulfillmentOrderShowQuery>(
		session,
		GET_FULFILLMENT_ORDER_DETAILS,
		fulfillmentOrderInput
	);
	return (
		fulfillmentOrder.assignedLocation.location.id ===
		fulfillmentService.location.id
	);
}
