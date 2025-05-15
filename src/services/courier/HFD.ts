import type { Session } from '../../session.js';
import type {
	CancelDeliveryRequest,
	CancelDeliveryResponse,
	CreateDeliveryRequest,
	CreateDeliveryResponse,
	GetShippingLabelRequest,
	GetShippingLabelResponse,
	UpdateDeliveryRequest,
	UpdateDeliveryResponse,
} from '../../types/couriers/index.js';
import { DeliveryCourier } from './DeliveryCourier.js';

export class HFD extends DeliveryCourier {
	async createDelivery(
		session: Session,
		request: CreateDeliveryRequest
	): Promise<CreateDeliveryResponse> {
		throw new Error('Not implemented');
	}

	async getShippingLabel(
		session: Session,
		request: GetShippingLabelRequest
	): Promise<GetShippingLabelResponse> {
		throw new Error('Not implemented');
	}

	async cancelDelivery(
		session: Session,
		request: CancelDeliveryRequest
	): Promise<CancelDeliveryResponse> {
		throw new Error('Not implemented');
	}

	async updateDelivery(
		session: Session,
		request: UpdateDeliveryRequest
	): Promise<UpdateDeliveryResponse> {
		throw new Error('Not implemented');
	}
}
