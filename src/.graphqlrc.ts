import { ApiType, shopifyApiProject } from '@shopify/api-codegen-preset';

export default {
	// For syntax highlighting / auto-complete when writing operations
	// schema: 'https://shopify.dev/admin-graphql-direct-proxy',
	// documents: ['./**/*.{js,ts,jsx,tsx,graphql}', '!**/node_modules'],
	projects: {
		// To produce variable / return types for Admin API operations
		admin: shopifyApiProject({
			apiType: ApiType.Admin,
			apiVersion: '2025-04',
			documents: ['./services/shopify/graphql/{queries,mutations}.ts'],
			outputDir: './types/generated/admin',
		}),
		storefront: shopifyApiProject({
			apiType: ApiType.Storefront,
			apiVersion: '2025-04',
			documents: ['./services/shopify/graphql/storefront.ts'],
			outputDir: './types/generated/storefront',
		}),
	},
};
