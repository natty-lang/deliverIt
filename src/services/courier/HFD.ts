import type { Settings } from '@prisma/client';
import {
	COURIERS,
	HFD_LOCATION_METAFIELDS_DEFINITIONS,
} from '../../constants.js';
import { getSettingsByDomainAndCourier } from '../../controllers/app-controller.js';
import type {
	GraphqlFulfillmentOrder,
	GraphqlOrder,
} from '../../controllers/fulfillment-orders-controller.js';
import { monitoredAxios } from '../../libs/axios/index.js';
import type { Session } from '../../session.js';
import type {
	HFDCancelDeliveryResponse,
	HFDCreateDeliveryResponse,
	HFDSuccessResponse,
} from '../../types/couriers/hfd.js';
import type {
	CancelDeliveryRequest,
	CancelDeliveryResponse,
	CreateDeliveryRequest,
	CreateDeliveryResponse,
	GetShippingLabelRequest,
	UpdateDeliveryRequest,
} from '../../types/couriers/index.js';
import type {
	FulfillmentOrderShowQuery,
	FulfillmentOrderShowQueryVariables,
} from '../../types/generated/admin/admin.generated.js';
import { config } from '../../utils/config.js';
import { getHFDLocationTokenAndClientId } from '../../utils/index.js';
import { graphql } from '../shopify/graphql/graphql.js';
import { GET_FULFILLMENT_ORDER_DETAILS } from '../shopify/graphql/queries.js';
import { DeliveryCourier } from './DeliveryCourier.js';

export class HFD extends DeliveryCourier {
	async createDelivery(
		session: Session,
		request: CreateDeliveryRequest
	): Promise<CreateDeliveryResponse> {
		const settings = await getSettingsByDomainAndCourier(
			session.shop,
			COURIERS.HFD
		);
		const orderData = await this.getFulfillmentOrderData(
			session,
			request,
			settings
		);

		const { data } = await monitoredAxios.post<HFDCreateDeliveryResponse>(
			`${config('hfdApiUrl')}/create`,
			orderData,
			{
				headers: {
					'Content-Type': 'application/json',
					Authorization: `Bearer ${orderData.token}`,
				},
			}
		);

		if (data.errorCode !== '0' && data.errorCode !== 'NULL') {
			throw new Error(`HFD API Error: ${data.errorMessage}`);
		}

		const successResponse = data as HFDSuccessResponse;
		return {
			shippingNumber: successResponse.shipmentNumber,
			trackingNumber: successResponse.randNumber,
			trackingUrl: `${config('hfdTrackingBaseUrl')}/${
				successResponse.randNumber
			}`,
		};
	}

	async getShippingLabel(request: GetShippingLabelRequest): Promise<Buffer> {
		const response = await monitoredAxios.get(
			`${config('hfdApiUrl')}/shipments/${request.shippingNumber}/label`,
			{
				headers: {
					Authorization: `Bearer ${request.token}`,
				},
				responseType: 'arraybuffer',
			}
		);

		if (response.headers['content-type'] !== 'application/pdf') {
			throw new Error('Expected a PDF file');
		}

		return Buffer.from(response.data);
	}

	async cancelDelivery(
		request: CancelDeliveryRequest
	): Promise<CancelDeliveryResponse> {
		const { data } = await monitoredAxios.delete<HFDCancelDeliveryResponse>(
			`${config('hfdApiUrl')}/shipments/${request.trackingNumber}`,
			{
				headers: {
					Authorization: `Bearer ${request.token}`,
				},
			}
		);

		if (data.status !== 'OK') {
			throw new Error(`HFD API Error: ${data.status_desc}`);
		}

		return {
			success: true,
			trackingNumber: data.mishloah,
		};
	}

	async updateDelivery(
		session: Session,
		request: UpdateDeliveryRequest
	): Promise<CreateDeliveryResponse> {
		// Cancel the existing delivery
		await this.cancelDelivery({
			trackingNumber: request.trackingNumber,
			token: request.token,
		});

		// Create the new delivery using the existing function
		const createRequest: CreateDeliveryRequest = {
			fulfillmentOrderId: request.fulfillmentOrderId,
			shippingType: request.shippingType,
			packages: request.packages,
			remarks: request.remarks,
		};
		return this.createDelivery(session, createRequest);
	}

	private async getFulfillmentOrderData(
		session: Session,
		request: CreateDeliveryRequest,
		settings: Settings
	) {
		const variables: FulfillmentOrderShowQueryVariables = {
			id: request.fulfillmentOrderId,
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
		const order = await graphql<FulfillmentOrderShowQuery>(
			session,
			GET_FULFILLMENT_ORDER_DETAILS,
			variables
		);
		const { token, clientId } = getHFDLocationTokenAndClientId(
			order.assignedLocation?.location,
			settings?.expressDeliveryName,
			order.order.shippingLines?.nodes[0]?.title
		);

		if (!token || !clientId) {
			throw new Error('HFD API Error: No token or clientId found');
		}
		return {
			token,
			clientNumber: clientId,
			mesiraIsuf: 'מסירה',
			shipmentTypeCode: request.shippingType,
			ordererName: order.destination?.firstName,
			cargoTypeHaloch: request.shippingType,
			nameTo: `${order.destination?.firstName} ${order.destination?.lastName}`,
			cityName: order.destination?.city,
			streetName: order.destination?.address1,
			packsHaloch: request.packages,
			houseNum: order.destination?.address2,
			telFirst: order.destination?.phone,
			addressRemarks: request.remarks,
			email: order.destination?.email,
			cityCode: order.destination?.city,
			streetCode: order.destination?.address1,
			referenceNum1: order.orderName,
			referenceNum2: '',
			pudoCodeDestination: request.pickupPointId
				? Number(request.pickupPointId)
				: undefined,
			orderItems: order.lineItems?.nodes?.map((item) => ({
				code: item.sku,
				quantity: item.totalQuantity,
			})),
		};
	}

	setDeliveryInput(
		order: GraphqlOrder,
		fulfillmentOrder: GraphqlFulfillmentOrder
	): CreateDeliveryRequest {
		const shippingLine = order.shippingLines.nodes[0];
		const isPickMeUp = shippingLine?.source === 'boa-ideas-pickmeup-v2';
		const puPointId =
			isPickMeUp && shippingLine?.code?.toLowerCase().startsWith('hfd')
				? shippingLine.code.replace('hfd-', '')
				: null;

		return {
			fulfillmentOrderId: fulfillmentOrder.id,
			shippingType: puPointId ? 50 : 35,
			packages: 1,
			remarks: '',
			pickupPointId: String(puPointId),
		};
	}
}
