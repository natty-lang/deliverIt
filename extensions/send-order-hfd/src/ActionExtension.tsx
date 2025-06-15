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
		error: orderError,
	} = useOrder(data.selected);
	const {
		isLoading,
		error: sendToHFDError,
		orderSent,
		sendToHFD,
	} = useSendToHFD({
		selectedFulfillment,
		selectedPackageNumber,
		selectedShippingType,
		addressRemarks,
		pickupPointNumber,
		fetchOrder,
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
	const isPrimaryActionDisabled =
		isLoading || !selectedFulfillment || selectedFulfillment?.status !== 'OPEN';
	const error = orderError || sendToHFDError;
	return (
		<AdminAction
			title="Select Fulfillment Order to send to HFD"
			primaryAction={
				shipmentData ? (
					<Button
						variant="primary"
						disabled={isPrimaryActionDisabled}
						onPress={() => sendToHFD(true)}
					>
						Fulfill and Close Order
					</Button>
				) : (
					<Button
						variant="primary"
						disabled={isPrimaryActionDisabled || orderSent}
						onPress={() => sendToHFD(false)}
					>
						{orderSent ? 'Shipment was created' : 'Create shipment'}
					</Button>
				)
			}
			secondaryAction={
				<Button variant="secondary" onPress={close}>
					Close
				</Button>
			}
		>
			<BlockStack>
				{!order && <Text>Loading...</Text>}
				{order && (
					<>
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
					</>
				)}
				{error && (
					<Box padding="base">
						<Banner tone="critical">{error}</Banner>
					</Box>
				)}
			</BlockStack>
		</AdminAction>
	);
}
