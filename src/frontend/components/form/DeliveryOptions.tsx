import { Divider, FormLayout, TextField } from '@shopify/polaris';
import React from 'react';
import { COURIERS } from '../../constants.js';
import type { AppSettings } from '../../types/settings.types.js';

type DeliveryOptionsProps = {
	deliveryCompany: AppSettings['deliveryCompany'];
	expressShippingMethodName: {
		value: AppSettings['expressShippingMethodName'];
		onChange: (value: AppSettings['expressShippingMethodName']) => void;
	};
};

export function DeliveryOptions({
	expressShippingMethodName,
	deliveryCompany,
}: DeliveryOptionsProps) {
	return (
		<>
			{deliveryCompany === COURIERS.HFD && (
				<>
					<Divider borderColor="transparent" borderWidth="100" />
					<TextField
						label="Name of an express shipping method"
						type="text"
						autoComplete=""
						{...expressShippingMethodName}
					/>
				</>
			)}
		</>
	);
}
