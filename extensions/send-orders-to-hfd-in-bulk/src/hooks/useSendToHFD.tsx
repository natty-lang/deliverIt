import { useApi } from '@shopify/ui-extensions-react/admin';
import { useState } from 'react';

const TARGET = 'admin.order-index.selection-action.render';

export function useSendToHFD() {
	const { data } = useApi(TARGET);
	const [isLoading, setIsLoading] = useState(false);
	const [isSuccess, setIsSuccess] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const sendOrdersInBulk = async (shouldFulfill = false) => {
		if (!data?.selected?.length) {
			setError('No orders were selected');
			return;
		}
		try {
			setIsLoading(true);
			const res = await fetch('/api/hfd/admin/delivery/bulk', {
				headers: {
					'Content-Type': 'application/json',
				},
				method: 'POST',
				body: JSON.stringify({
					orders: data.selected,
					shouldFulfill,
				}),
			});
			const responseData = await res.json();
			if (!res.ok) {
				throw new Error(responseData.message);
			}
			setIsSuccess(true);
		} catch (error) {
			setError(
				error instanceof Error ? error.message : 'An unknown error occurred'
			);
		} finally {
			setIsLoading(false);
		}
	};

	return {
		isLoading,
		isSuccess,
		error,
		sendOrdersInBulk,
	};
}
