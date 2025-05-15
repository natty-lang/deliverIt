import { FooterHelp, Link, Text } from '@shopify/polaris';
import React from 'react';

export function BoaFooter() {
	return (
		<FooterHelp>
			<Text as="span">
				Developed with &hearts; by{' '}
				<Link target="_blank" url="https://boaideas.co.il">
					BOA Ideas
				</Link>{' '}
				| Learn more{' '}
				<Link target="_blank" url="https://apps.shopify.com/partners/boaideas">
					our Apps
				</Link>
			</Text>
		</FooterHelp>
	);
}
