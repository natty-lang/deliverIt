import { useAppBridge } from '@shopify/app-bridge-react';
import {
	type SubmitResult,
	notEmpty,
	useDirty,
	useField,
	useForm,
} from '@shopify/react-form';
import { useMutation, useQuery } from '@tanstack/react-query';
import { SUBSCRIPTION_PLANS } from '../../constants.js';
import type { AppSettings } from '../../types/settings.types.js';

export function useSettingsForm() {
	const defaults: AppSettings = {
		deliveryCompany: 'HFD',
		sendDeliveryTrigger: 'ORDER_CREATED',
		expressShippingMethodName: '',
		subscriptionPlan: SUBSCRIPTION_PLANS.PREMIUM,
	};
	const shopify = useAppBridge();

	const { data, isFetching } = useQuery({
		queryKey: ['settings'],
		queryFn: getSettings,
		initialData: defaults,
	});

	const mutation = useMutation({
		mutationFn: submitSettings,
		onSuccess: (response) => {
			if (response.status === 'success') {
				form.makeClean();
				shopify.toast.show('Settings were saved successfully');
			}
		},
	});

	const {
		deliveryCompany,
		sendDeliveryTrigger,
		expressShippingMethodName,
		subscriptionPlan,
		fulfillmentServiceToken,
		fulfillmentServiceClientId,
		fulfillmentServiceExpressToken,
		fulfillmentServiceExpressClientId,
	} = data;
	const form = useForm({
		fields: {
			// deliveryCompany: useField({
			// 	value: deliveryCompany,
			// 	validates: [notEmpty('Delivery company is required')],
			// }),
			sendDeliveryTrigger: useField({
				value: sendDeliveryTrigger,
				validates: [],
			}),
			expressShippingMethodName: useField({
				value: expressShippingMethodName,
				validates: [],
			}),
			fulfillmentServiceToken: useField({
				value: fulfillmentServiceToken,
				validates:
					subscriptionPlan === SUBSCRIPTION_PLANS.PREMIUM
						? [notEmpty('Fulfillment service token is required')]
						: [],
			}),
			fulfillmentServiceClientId: useField({
				value: fulfillmentServiceClientId,
				validates:
					subscriptionPlan === SUBSCRIPTION_PLANS.PREMIUM
						? [notEmpty('Fulfillment service client id is required')]
						: [],
			}),
			fulfillmentServiceExpressToken: useField({
				value: fulfillmentServiceExpressToken,
				validates: [],
			}),
			fulfillmentServiceExpressClientId: useField({
				value: fulfillmentServiceExpressClientId,
				validates: [],
			}),
		},
		onSubmit: async (
			fieldValues: Omit<AppSettings, 'subscriptionPlan' | 'deliveryCompany'>
		) => {
			return mutation.mutateAsync(fieldValues);
		},
	});

	const isDirty = useDirty(form.fields);
	return {
		isFetching,
		form,
		subscriptionPlan,
		deliveryCompany,
		isDirty,
	};
}

async function getSettings(): Promise<AppSettings> {
	const response = await fetch('/api/settings');
	const data = await response.json();
	if (!response.ok) {
		throw new Error(data?.message || 'Network Error');
	}
	return data;
}

async function submitSettings(
	fieldValues: Omit<AppSettings, 'subscriptionPlan' | 'deliveryCompany'>
): Promise<SubmitResult> {
	const response = await fetch('/api/settings', {
		method: 'POST',
		body: JSON.stringify(fieldValues),
		headers: {
			'Content-Type': 'application/json',
		},
	});
	const data = await response.json();
	if (!response.ok) {
		return {
			status: 'fail',
			errors: [{ message: data?.message ?? 'Network Error' }],
		};
	}
	return { status: 'success' };
}
