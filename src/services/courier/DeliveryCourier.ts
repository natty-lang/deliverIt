import type { Session } from '../../session.js';
import type {
	CancelDeliveryRequest,
	CancelDeliveryResponse,
	CreateDeliveryRequest,
	CreateDeliveryResponse,
	GetShippingLabelRequest,
	GetShippingLabelResponse,
} from '../../types/couriers/index.js';

export abstract class DeliveryCourier {
	abstract createDelivery(
		session: Session,
		request: CreateDeliveryRequest
	): Promise<CreateDeliveryResponse>;

	abstract getShippingLabel(request: GetShippingLabelRequest): Promise<Buffer>;

	abstract cancelDelivery(
		request: CancelDeliveryRequest
	): Promise<CancelDeliveryResponse>;
}
