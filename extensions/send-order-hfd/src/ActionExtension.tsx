import {
	AdminAction,
	Banner,
	BlockStack,
	Box,
	Button,
	Text,
	reactExtension,
	useApi,
} from '@shopify/ui-extensions-react/admin';
import { useEffect, useState } from 'react';
import { FulfillmentButton } from './components/FulfillmentButton.js';
import { FulfillmentOrders } from './components/FulfillmentOrders.jsx';
import { PrintButton } from './components/PrintButton.js';
import { ShippingType } from './components/ShippingType.jsx';
import { useOrder } from './hooks/useOrder.js';
import { useSendToHFD } from './hooks/useSendToHFD.js';

// The target used here must match the target used in the extension's toml file (./shopify.extension.toml)
const TARGET = 'admin.order-details.action.render';

export default reactExtension(TARGET, () => <App />);

function App() {
	const { close, data } = useApi(TARGET);
	const [selectedPackageNumber, setSelectedPackageNumber] =
		useState<string>('1');
	const [selectedShippingType, setSelectedShippingType] = useState<'35' | '50'>(
		'35'
	);
	const [addressRemarks, setAddressRemarks] = useState<string>('');
	const [pickupPointNumber, setPickupPointNumber] = useState<string>('');
	const {
		order,
		selectedFulfillment,
		setSelectedFulfillment,
		shipmentData,
		fetchOrder,
	} = useOrder(data.selected);
	const { isLoading, error, orderSent, sendToHFD } = useSendToHFD({
		selectedFulfillment,
		selectedPackageNumber,
		selectedShippingType,
		addressRemarks,
		pickupPointNumber,
	});
	// biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
	useEffect(() => {
		fetchOrder();
	}, [data.selected]);

	function handleFulfillmentChange(value: string) {
		const selectedFulfillment =
			order.fulfillmentOrders.nodes.find((fo) => fo.id === value) ?? null;
		setSelectedFulfillment(
			selectedFulfillment
				? {
						id: selectedFulfillment.id,
						status: selectedFulfillment.status,
						name: selectedFulfillment.assignedLocation.location.name ?? '',
					}
				: null
		);
	}
	return (
		<AdminAction
			title="HFD"
			primaryAction={
				<Button
					variant="primary"
					disabled={isLoading || !selectedFulfillment || orderSent}
					onPress={() => sendToHFD(false)}
				>
					{orderSent ? 'Shipment was created' : 'Create shipment'}
				</Button>
			}
			secondaryAction={
				<Button variant="secondary" onPress={close}>
					Close
				</Button>
			}
		>
			<BlockStack>
				<Text fontWeight="bold">Select Fulfillment Order to send to HFD</Text>
				{error && <Banner tone="critical">{error}</Banner>}
				{!order && <Text>Loading...</Text>}
				{order && (
					<Box padding="base">
						<FulfillmentOrders
							fulfillmentOrders={order.fulfillmentOrders}
							selected={selectedFulfillment}
							onChange={handleFulfillmentChange}
						/>

						{shipmentData && (
							<PrintButton
								fulfillmentOrderId={selectedFulfillment?.id}
								shippingNumber={shipmentData?.shippingNumber}
							/>
						)}
						<FulfillmentButton
							selectedFulfillment={selectedFulfillment}
							sendToHFD={sendToHFD}
						/>

						<ShippingType
							selectedShippingType={selectedShippingType}
							setSelectedShippingType={setSelectedShippingType}
							addressRemarks={addressRemarks}
							setAddressRemarks={setAddressRemarks}
							pickupPointNumber={pickupPointNumber}
							setPickupPointNumber={setPickupPointNumber}
							selectedPackageNumber={selectedPackageNumber}
							setSelectedPackageNumber={setSelectedPackageNumber}
						/>
					</Box>
				)}
			</BlockStack>
		</AdminAction>
	);
}
