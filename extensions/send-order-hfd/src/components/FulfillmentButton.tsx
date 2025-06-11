import { Button } from '@shopify/ui-extensions-react/admin';

import { Box } from '@shopify/ui-extensions-react/admin';
import type { FulfillmentButtonProps } from '../types';

export function FulfillmentButton({
	selectedFulfillment,
	sendToHFD,
}: FulfillmentButtonProps) {
	return (
		<Box paddingBlockStart="base">
			<Button
				onPress={() => sendToHFD(true)}
				disabled={selectedFulfillment?.status !== 'OPEN'}
				variant="primary"
			>
				Fulfill and Close Order
			</Button>
		</Box>
	);
}
