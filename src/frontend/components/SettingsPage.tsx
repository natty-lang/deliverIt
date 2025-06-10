import {
	Button,
	Divider,
	Form,
	FormLayout,
	Select,
	SkeletonBodyText,
} from '@shopify/polaris';
import React from 'react';
import { useSettingsForm } from '../hooks/forms/index.js';
import type { AutomaticMethod } from '../types/settings.types.js';
import { FormErrors } from './FormErrors.jsx';
import { DeliveryCompanySelector, DeliveryOptions } from './form/index.js';

export function SettingsForm() {
	const { form, isFetching, subscriptionPlan, deliveryCompany } =
		useSettingsForm();

	const {
		fields: { sendDeliveryTrigger, expressShippingMethodName },
		submit,
		submitting,
		dirty,
		submitErrors,
	} = form;
	// Hardcoded delivery companies and send order options
	const deliveryCompanies = [{ label: 'HFD', value: 'HFD' }];
	const sendOrderOptions = [
		{ label: 'Order Created', value: 'ORDER_CREATED' },
		{ label: 'Fulfillment Created', value: 'FULFILLMENT_CREATED' },
		{ label: 'Delayed', value: 'DELAYED' },
		{ label: 'Manual', value: 'MANUAL' },
	];

	const isPremium = subscriptionPlan === 'premium';

	if (isFetching) {
		return <SkeletonBodyText />;
	}
	return (
		<Form onSubmit={submit}>
			<FormErrors submitErrors={submitErrors} />
			<Divider borderColor="transparent" borderWidth="100" />
			<FormLayout>
				<DeliveryCompanySelector
					deliveryCompanies={deliveryCompanies}
					deliveryCompany={deliveryCompany}
				/>

				{isPremium && (
					<>
						<Divider borderColor="transparent" borderWidth="100" />
						<Select
							label="Send Orders"
							options={sendOrderOptions}
							value={sendDeliveryTrigger.value}
							onChange={(selected: AutomaticMethod) =>
								sendDeliveryTrigger.onChange(selected)
							}
						/>
					</>
				)}

				<DeliveryOptions
					deliveryCompany={deliveryCompany}
					expressShippingMethodName={expressShippingMethodName}
				/>

				<Button variant="primary" submit loading={submitting} disabled={!dirty}>
					Save
				</Button>
			</FormLayout>
		</Form>
	);
}
