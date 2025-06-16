import {
	Button,
	Divider,
	Form,
	FormLayout,
	SkeletonBodyText,
} from '@shopify/polaris';
import React from 'react';
import { useSettingsForm } from '../hooks/forms/index.js';
import { FormErrors } from './FormErrors.jsx';
import { PremiumSettings } from './form/PremiumSettings.jsx';
import { DeliveryCompanySelector, DeliveryOptions } from './form/index.js';

export function SettingsForm() {
	const { isDirty, form, isFetching, subscriptionPlan, deliveryCompany } =
		useSettingsForm();

	const {
		fields: {
			sendDeliveryTrigger,
			expressShippingMethodName,
			fulfillmentServiceToken,
			fulfillmentServiceClientId,
			fulfillmentServiceExpressToken,
			fulfillmentServiceExpressClientId,
		},
		submit,
		submitting,
		submitErrors,
	} = form;

	const isPremium = subscriptionPlan === 'premium';

	if (isFetching) {
		return <SkeletonBodyText />;
	}

	return (
		<Form onSubmit={submit}>
			<FormErrors submitErrors={submitErrors} />
			<Divider borderColor="transparent" borderWidth="100" />
			<FormLayout>
				{/* <DeliveryCompanySelector
					deliveryCompanies={deliveryCompanies}
					deliveryCompany={deliveryCompany}
					/> */}

				{isPremium && (
					<PremiumSettings
						sendDeliveryTrigger={sendDeliveryTrigger}
						fulfillmentServiceToken={fulfillmentServiceToken}
						fulfillmentServiceClientId={fulfillmentServiceClientId}
						fulfillmentServiceExpressToken={fulfillmentServiceExpressToken}
						fulfillmentServiceExpressClientId={
							fulfillmentServiceExpressClientId
						}
					/>
				)}

				<DeliveryOptions
					deliveryCompany={deliveryCompany}
					expressShippingMethodName={expressShippingMethodName}
				/>

				<Button
					variant="primary"
					submit
					loading={submitting}
					disabled={!isDirty}
				>
					Save
				</Button>
			</FormLayout>
		</Form>
	);
}
