import { TitleBar } from '@shopify/app-bridge-react';
import { Layout, Page } from '@shopify/polaris';
import React from 'react';
import { BoaFooter, SettingsForm } from '../components/index.js';

export default function HomePage() {
	return (
		<Page narrowWidth>
			<TitleBar title="BOA Ideas" />
			<Layout>
				<Layout.Section>
					<SettingsForm />
					<BoaFooter />
				</Layout.Section>
			</Layout>
		</Page>
	);
}
