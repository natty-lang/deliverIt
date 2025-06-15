import { useEffect, useState } from 'react';
import type { UseSendToHFDProps, UseSendToHFDResult } from '../types';

export function useSendToHFD({
	selectedFulfillment,
	selectedPackageNumber,
	selectedShippingType,
	addressRemarks,
	pickupPointNumber,
	fetchOrder,
}: UseSendToHFDProps): UseSendToHFDResult {
	const [isLoading, setIsLoading] = useState<boolean>(false);
	const [error, setError] = useState<string | null>(null);
	const [orderSent, setOrderSent] = useState<boolean>(false);

	// biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
	useEffect(() => {
		setError(null);
	}, [selectedFulfillment]);
	const sendToHFD = async (shouldFulfill: boolean) => {
		if (!selectedFulfillment) {
			setError('No fulfillment order was selected');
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
			const defaultErrorMessage = shouldFulfill
				? 'Failed to fulfill order'
				: 'Failed to send order';
			const responseData = await res.json();
			if (!res.ok) {
				setError(responseData.message || defaultErrorMessage);
				setOrderSent(false);
				return;
			}
			if (!responseData.success) {
				setError(responseData.message || defaultErrorMessage);
				setOrderSent(false);
				return;
			}
			fetchOrder();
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
