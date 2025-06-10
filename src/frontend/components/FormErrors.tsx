import { Banner, Layout } from '@shopify/polaris';
import type { FormError } from '@shopify/react-form';

type FormErrorsProps = {
	submitErrors: FormError[];
};
export function FormErrors({ submitErrors }: FormErrorsProps) {
	return submitErrors.length > 0 ? (
		<Layout.Section>
			<Banner tone="critical">
				<p>There were some issues with your form submission:</p>
				<ul>
					{submitErrors.map(({ message }) => {
						return <li key={`${message}`}>{message}</li>;
					})}
				</ul>
			</Banner>
		</Layout.Section>
	) : null;
}
