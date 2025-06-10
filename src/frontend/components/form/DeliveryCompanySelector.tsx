import { FormLayout, Select } from '@shopify/polaris';
import React from 'react';
import type { AppSettings } from '../../types/settings.types.js';

export type DeliveryCompanySelectorProps = {
	// deliveryCompany: {
	// 	value: AppSettings['deliveryCompany'] | undefined;
	// 	onChange: (selected: AppSettings['deliveryCompany']) => void;
	// };
	deliveryCompany: AppSettings['deliveryCompany'];
	deliveryCompanies: { label: string; value: string }[];
};

export function DeliveryCompanySelector({
	deliveryCompany,
	deliveryCompanies,
}: DeliveryCompanySelectorProps) {
	return (
		<>
			<Select
				label="Delivery Company"
				options={deliveryCompanies}
				value={deliveryCompany}
				// onChange={(selected: string) =>
				// 	deliveryCompany.onChange(selected as AppSettings['deliveryCompany'])
				// }
				disabled={true}
			/>
		</>
	);
}
