import { useState } from 'react';
import type { UseSendToHFDProps, UseSendToHFDResult } from '../types';

export function useSendToHFD({
	selectedFulfillment,
	selectedPackageNumber,
	selectedShippingType,
	addressRemarks,
	pickupPointNumber,
}: UseSendToHFDProps): UseSendToHFDResult {
	const [isLoading, setIsLoading] = useState<boolean>(false);
	const [error, setError] = useState<string | null>(null);
	const [orderSent, setOrderSent] = useState<boolean>(false);

	const sendToHFD = async (shouldFulfill: boolean) => {
		if (!selectedFulfillment) {
			setError('No fulfillment order selected');
			return;
		}
		setIsLoading(true);
		setError(null);
		try {
			const res = await fetch('/api/hfd/admin/delivery/single', {
				headers: {
					'Content-Type': 'application/json',
				},
				method: 'POST',
				body: JSON.stringify({
					shipmentData: {
						fulfillmentOrderId: selectedFulfillment.id,
						packages: selectedPackageNumber,
						shippingType: selectedShippingType,
						remarks: addressRemarks,
						pickupPointId: pickupPointNumber,
					},
					shouldFulfill,
				}),
			});
			const responseData = await res.json();
			if (!res.ok) {
				setError(responseData.message || 'Failed to send order');
				setOrderSent(false);
				return;
			}
			setOrderSent(true);
		} catch (error: unknown) {
			setError(
				error && typeof error === 'object' && 'message' in error
					? (error as { message: string }).message
					: 'An error occurred while sending the order.'
			);
			setOrderSent(false);
		} finally {
			setIsLoading(false);
		}
	};

	return { isLoading, error, orderSent, sendToHFD };
}
