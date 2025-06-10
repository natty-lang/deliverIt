import { HFD_METAFIELD } from '../../constants.js';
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
import { graphql } from '../shopify/graphql/graphql.js';
import { GET_FULFILLMENT_ORDER_DETAILS } from '../shopify/graphql/queries.js';
import { DeliveryCourier } from './DeliveryCourier.js';

export class HFD extends DeliveryCourier {
	async createDelivery(
		session: Session,
		request: CreateDeliveryRequest
	): Promise<CreateDeliveryResponse> {
		const orderData = await this.getFulfillmentOrderData(session, request);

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

		if (data.errorCode !== '0') {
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
		request: CreateDeliveryRequest
	) {
		const variables: FulfillmentOrderShowQueryVariables = {
			id: request.fulfillmentOrderId,
			tokenNamespace: HFD_METAFIELD.TOKEN_NAMESPACE,
			tokenKey: HFD_METAFIELD.TOKEN_KEY,
			clientIdNamespace: HFD_METAFIELD.CLIENT_ID_NAMESPACE,
			clientIdKey: HFD_METAFIELD.CLIENT_ID_KEY,
		};
		const order = await graphql<FulfillmentOrderShowQuery>(
			session,
			GET_FULFILLMENT_ORDER_DETAILS,
			variables
		);
		const token = order.assignedLocation?.location?.token?.value;
		const clientId = order.assignedLocation?.location?.clientId?.value;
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
