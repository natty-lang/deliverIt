import { Box, Divider, FormLayout, Text, TextField } from '@shopify/polaris';
import React from 'react';
import type { AppSettings } from '../../types/settings.types.js';

type LocationCredentialsProps = {
	titleText: string;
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
	titleText,
}: LocationCredentialsProps) {
	return (
		<Box>
			<Text as="h5">{titleText}</Text>
			<FormLayout.Group>
				<TextField
					label="Token"
					type="text"
					autoComplete=""
					{...fulfillmentServiceToken}
				/>
				<TextField
					label="Client ID"
					type="text"
					autoComplete=""
					{...fulfillmentServiceClientId}
				/>
			</FormLayout.Group>
		</Box>
	);
}
