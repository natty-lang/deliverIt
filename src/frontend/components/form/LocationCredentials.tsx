import { Divider, FormLayout, TextField } from '@shopify/polaris';
import React from 'react';
import type { AppSettings } from '../../types/settings.types.js';

type LocationCredentialsProps = {
	fulfillmentServiceToken: {
		value: AppSettings['fulfillmentServiceToken'];
		onChange: (value: AppSettings['fulfillmentServiceToken']) => void;
	};
	fulfillmentServiceClientId: {
		value: AppSettings['fulfillmentServiceClientId'];
		onChange: (value: AppSettings['fulfillmentServiceClientId']) => void;
	};
};

export function LocationCredentials({
	fulfillmentServiceToken,
	fulfillmentServiceClientId,
}: LocationCredentialsProps) {
	return (
		<FormLayout.Group>
			<TextField
				label="Fulfillment Service Token"
				type="text"
				autoComplete=""
				{...fulfillmentServiceToken}
			/>
			<TextField
				label="Fulfillment Service Client ID"
				type="text"
				autoComplete=""
				{...fulfillmentServiceClientId}
			/>
		</FormLayout.Group>
	);
}
