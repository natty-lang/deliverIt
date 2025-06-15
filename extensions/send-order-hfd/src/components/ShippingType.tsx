import {
	ChoiceList,
	Select,
	Text,
	TextField,
} from '@shopify/ui-extensions-react/admin';
import { Box } from '@shopify/ui-extensions-react/admin';
import type { ShippingTypeProps } from '../types';

export function ShippingType({
	selectedShippingType,
	setSelectedShippingType,
	addressRemarks,
	setAddressRemarks,
	pickupPointNumber,
	setPickupPointNumber,
	selectedPackageNumber,
	setSelectedPackageNumber,
}: ShippingTypeProps) {
	return (
		<Box paddingBlockStart="base">
			<Box paddingBlockEnd="none">
				<Text>Select shipping type</Text>
			</Box>
			<ChoiceList
				choices={[
					{ label: 'Regular shipping', id: '35' },
					{ label: 'Pickup point', id: '50' },
				]}
				value={selectedShippingType}
				onChange={(value) => setSelectedShippingType(value as '35' | '50')}
			/>
			{selectedShippingType === '35' ? (
				<Box paddingBlockStart="base">
					<TextField
						label="Address remarks (optional)"
						value={addressRemarks}
						onChange={setAddressRemarks}
					/>
				</Box>
			) : (
				<Box paddingBlockStart="base">
					<TextField
						label="Pickup Point number"
						value={pickupPointNumber}
						onChange={setPickupPointNumber}
					/>
				</Box>
			)}
			<Box paddingBlockStart="base">
				<Select
					label="Packages Number"
					options={[1, 2, 3, 4, 5, 6].map((n) => ({
						label: n.toString(),
						value: n.toString(),
					}))}
					value={selectedPackageNumber}
					onChange={setSelectedPackageNumber}
				/>
			</Box>
		</Box>
	);
}
