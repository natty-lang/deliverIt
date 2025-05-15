import { TitleBar } from '@shopify/app-bridge-react';
import { EmptyState, Layout, Page } from '@shopify/polaris';
import React from 'react';
import { BoaFooter } from '../components/index.js';

export default function HomePage() {
	return (
		<Page narrowWidth>
			<TitleBar title="BOA Ideas" />
			<Layout>
				<Layout.Section>
					<EmptyState
						heading="BOA Ideas"
						image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
					/>
					<BoaFooter />
				</Layout.Section>
			</Layout>
		</Page>
	);
}
