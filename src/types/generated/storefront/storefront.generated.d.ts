/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable eslint-comments/no-unlimited-disable */
/* eslint-disable */
import type * as StorefrontTypes from './storefront.types.js';

export type ExampleStorefrontQueryVariables = StorefrontTypes.Exact<{ [key: string]: never; }>;


export type ExampleStorefrontQuery = { result: Pick<StorefrontTypes.Shop, 'id'> };

interface GeneratedQueryTypes {
  "#graphql\nquery ExampleStorefront {\n  result: shop {\n    id\n  }\n}\n": {return: ExampleStorefrontQuery, variables: ExampleStorefrontQueryVariables},
}

interface GeneratedMutationTypes {
}
declare module '@shopify/storefront-api-client' {
  type InputMaybe<T> = StorefrontTypes.InputMaybe<T>;
  interface StorefrontQueries extends GeneratedQueryTypes {}
  interface StorefrontMutations extends GeneratedMutationTypes {}
}
