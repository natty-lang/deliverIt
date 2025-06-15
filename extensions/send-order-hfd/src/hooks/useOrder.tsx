import { useEffect, useState } from 'react';
import { HFD_ORDER_METAFIELD } from '../constants.js';
import { GET_ORDER_FOR_ADMIN } from '../queries.js';
import type {
	GetOrderQuery,
	OrderShipmentMetafieldValue,
	UseOrderResult,
} from '../types.js';
import { gidToRestId } from '../utils/gid-to-rest.js';

export function useOrder(
	selected: { id: string }[] | undefined
): UseOrderResult {
	const [order, setOrder] = useState<GetOrderQuery['result'] | null>(null);
	const [selectedFulfillment, setSelectedFulfillment] = useState<{
		id: string;
		status: string;
		name: string;
	} | null>(null);
	const [shipmentData, setShipmentData] =
		useState<OrderShipmentMetafieldValue | null>(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	async function fetchOrder(isRefetch = false) {
		if (!selected || !selected[0]?.id) {
			return;
		}
		setLoading(true);
		setError(null);
		try {
			const res = await fetch('shopify:admin/api/graphql.json', {
				method: 'POST',
				body: JSON.stringify({
					query: GET_ORDER_FOR_ADMIN,
					variables: {
						id: selected[0].id,
						shipmentNamespace: HFD_ORDER_METAFIELD.NAMESPACE,
						shipmentKey: HFD_ORDER_METAFIELD.KEY,
					},
				}),
			});

			if (!res.ok) {
				setError('Failed to fetch order');
				setLoading(false);
				return;
			}
			const orderData: { data: GetOrderQuery } = await res.json();
			const result = orderData.data.result;
			setOrder(result);
			if (!result?.fulfillmentOrders?.nodes?.length) {
				return;
			}
			const fulfillmentOrder = isRefetch
				? selectedFulfillment
				: result.fulfillmentOrders.nodes[0];

			if (!isRefetch) {
				setSelectedFulfillment({
					id: fulfillmentOrder.id,
					status: fulfillmentOrder.status,
					name:
						'assignedLocation' in fulfillmentOrder
							? fulfillmentOrder.assignedLocation.location.name
							: '',
				});
			}

			if (result?.shipmentData?.value) {
				const saved = JSON.parse(
					result.shipmentData.value ?? '[]'
				) as OrderShipmentMetafieldValue[];
				setShipmentData(
					saved.find((i) => {
						return (
							Number(i.fulfillmentOrderId) === gidToRestId(fulfillmentOrder.id)
						);
					}) ?? null
				);
			}
		} catch (err) {
			setError('Failed to fetch order');
		} finally {
			setLoading(false);
		}
	}
	useEffect(() => {
		setError(null);
		if (!order?.shipmentData?.value || !selectedFulfillment) {
			return;
		}
		const saved = JSON.parse(
			order.shipmentData.value ?? '[]'
		) as OrderShipmentMetafieldValue[];
		setShipmentData(
			saved.find(
				(i) =>
					Number(i.fulfillmentOrderId) === gidToRestId(selectedFulfillment.id)
			) ?? null
		);
	}, [order?.shipmentData?.value, selectedFulfillment]);
	return {
		order,
		selectedFulfillment,
		setSelectedFulfillment,
		shipmentData,
		loading,
		error,
		fetchOrder: fetchOrder,
	};
}
