import { Select } from '@shopify/polaris';
import React from 'react';
import type { AppSettings } from '../../types/settings.types.js';

export type DeliveryCompanySelectorProps = {
	deliveryCompany: {
		value: AppSettings['deliveryCompany'] | undefined;
		onChange: (selected: AppSettings['deliveryCompany']) => void;
	};
};

export function DeliveryCompanySelector({
	deliveryCompany,
}: DeliveryCompanySelectorProps) {
	const deliveryCompanies = [{ label: 'HFD', value: 'HFD' }];

	return (
		<>
			<Select
				label="Delivery Company"
				options={deliveryCompanies}
				value={deliveryCompany.value}
				onChange={(selected: string) =>
					deliveryCompany.onChange(selected as AppSettings['deliveryCompany'])
				}
				disabled={true}
			/>
		</>
	);
}
