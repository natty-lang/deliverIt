import { FormLayout, Select, Text } from '@shopify/polaris';
import type {
	AppSettings,
	AutomaticMethod,
} from '../../types/settings.types.js';
import { LocationCredentials } from './index.js';

type PremiumSettingsProps = {
	sendDeliveryTrigger: {
		value: AutomaticMethod;
		onChange: (value: AutomaticMethod) => void;
	};
	fulfillmentServiceToken: {
		value: AppSettings['fulfillmentServiceToken'];
		onChange: (value: AppSettings['fulfillmentServiceToken']) => void;
	};
	fulfillmentServiceClientId: {
		value: AppSettings['fulfillmentServiceClientId'];
		onChange: (value: AppSettings['fulfillmentServiceClientId']) => void;
	};
};

export function PremiumSettings({
	sendDeliveryTrigger,
	fulfillmentServiceToken,
	fulfillmentServiceClientId,
}: PremiumSettingsProps) {
	const sendOrderOptions = [
		{ label: 'Order Created', value: 'ORDER_CREATED' },
		{ label: 'Fulfillment Created', value: 'FULFILLMENT_CREATED' },
		{ label: 'Delayed', value: 'DELAYED' },
		{ label: 'Manual', value: 'MANUAL' },
	];
	return (
		<FormLayout>
			<Text as="h3" variant="headingMd">
				Premium Settings
			</Text>
			<Select
				label="Send Orders method"
				options={sendOrderOptions}
				value={sendDeliveryTrigger.value}
				onChange={(selected: AutomaticMethod) =>
					sendDeliveryTrigger.onChange(selected)
				}
			/>
			<LocationCredentials
				fulfillmentServiceToken={fulfillmentServiceToken}
				fulfillmentServiceClientId={fulfillmentServiceClientId}
			/>
		</FormLayout>
	);
}
