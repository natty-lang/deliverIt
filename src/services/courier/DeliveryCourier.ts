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

export abstract class DeliveryCourier {
	abstract createDelivery(
		session: Session,
		request: CreateDeliveryRequest
	): Promise<CreateDeliveryResponse>;

	abstract getShippingLabel(
		session: Session,
		request: GetShippingLabelRequest
	): Promise<GetShippingLabelResponse>;

	abstract cancelDelivery(
		session: Session,
		request: CancelDeliveryRequest
	): Promise<CancelDeliveryResponse>;

	abstract updateDelivery(
		session: Session,
		request: UpdateDeliveryRequest
	): Promise<UpdateDeliveryResponse>;
}
