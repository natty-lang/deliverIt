import { Select, Text } from '@shopify/ui-extensions-react/admin';
import type { ReactElement } from 'react';
import type { FulfillmentOrderProps } from '../types.js';

export function FulfillmentOrders({
	fulfillmentOrders,
	selected,
	onChange,
}: FulfillmentOrderProps): ReactElement {
	if (!fulfillmentOrders?.nodes?.length)
		return <Text>No fulfillment orders.</Text>;
	if (!selected) return <Text>No fulfillment order selected.</Text>;
	if (fulfillmentOrders?.nodes?.length === 1) {
		return (
			<>
				<Text>Fulfillment order</Text>
				<Text>
					{` Location: ${selected?.name} | Status: ${selected?.status}`}
				</Text>
			</>
		);
	}
	const options = fulfillmentOrders.nodes.map((fo) => ({
		label: `Location: ${fo?.assignedLocation?.location?.name} | Status: ${fo.status}`,
		value: fo.id,
	}));
	return (
		<Select
			label="Select Fulfillment Order"
			options={options}
			value={selected?.id}
			key={selected?.id}
			onChange={onChange}
		/>
	);
}
