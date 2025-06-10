import { Box, Link } from '@shopify/ui-extensions-react/admin';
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
			{/* FIX THE REDIRECT */}
			<Link
				target="_blank"
				to={`/hfd/labels/${shippingNumber}/${restFulfillmentOrderId}`}
				href={`/hfd/labels/${shippingNumber}/${restFulfillmentOrderId}`}
			>
				Re-print Label
			</Link>
		</Box>
	);
}
