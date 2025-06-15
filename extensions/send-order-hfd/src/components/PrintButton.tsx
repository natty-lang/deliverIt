import { Box, Button, Link } from '@shopify/ui-extensions-react/admin';
import {} from '@shopify/ui-extensions/admin';
import type { PrintButtonProps } from '../types';
import { gidToRestId } from '../utils/gid-to-rest';

export function PrintButton({
	shippingNumber,
	fulfillmentOrderId,
}: PrintButtonProps) {
	const restFulfillmentOrderId =
		fulfillmentOrderId && gidToRestId(fulfillmentOrderId);
	return (
		<Box paddingBlockStart="base">
			<Button
				variant="primary"
				target="_blank"
				to={`/hfd/labels/${shippingNumber}/${restFulfillmentOrderId}`}
			>
				Print Label
			</Button>
		</Box>
	);
}
