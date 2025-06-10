import type { FulfillmentOrderShowQuery } from '../types/generated/admin/admin.generated.js';

export type GraphqlLocation = NonNullable<
	FulfillmentOrderShowQuery['result']
>['assignedLocation']['location'];
export function getHFDLocationTokenAndClientId(
	location: GraphqlLocation,
	expressDeliveryName?: string | null,
	shippingLine?: string | null
): { token: string; clientId: string } {
	if (expressDeliveryName && expressDeliveryName === shippingLine) {
		if (
			!location?.expressDeliveryToken?.value ||
			!location?.expressDeliveryClientId?.value
		) {
			throw new Error('Express delivery token or client id is not found');
		}
		return {
			token: location?.expressDeliveryToken?.value,
			clientId: location?.expressDeliveryClientId?.value,
		};
	}
	if (!location?.token?.value || !location?.clientId?.value) {
		throw new Error('Token or client id is not found');
	}
	return {
		token: location?.token?.value,
		clientId: location?.clientId?.value,
	};
}
