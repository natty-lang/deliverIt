import {
	type SubmitResult,
	// notEmpty,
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

	const { data, isFetching } = useQuery({
		queryKey: ['settings'],
		queryFn: getSettings,
		initialData: defaults,
	});

	const mutation = useMutation({
		mutationFn: submitSettings,
	});

	const {
		deliveryCompany,
		sendDeliveryTrigger,
		expressShippingMethodName,
		subscriptionPlan,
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
		},
		onSubmit: async (
			fieldValues: Omit<AppSettings, 'subscriptionPlan' | 'deliveryCompany'>
		) => mutation.mutateAsync(fieldValues),
	});
	return { isFetching, form, subscriptionPlan, deliveryCompany };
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
