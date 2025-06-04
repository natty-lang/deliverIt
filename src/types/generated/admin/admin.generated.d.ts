/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable eslint-comments/no-unlimited-disable */
/* eslint-disable */
import type * as AdminTypes from './admin.types.js';

export type FulfillmentOrderShowQueryVariables = AdminTypes.Exact<{
  id: AdminTypes.Scalars['ID']['input'];
  tokenNamespace: AdminTypes.Scalars['String']['input'];
  tokenKey: AdminTypes.Scalars['String']['input'];
  clientIdNamespace: AdminTypes.Scalars['String']['input'];
  clientIdKey: AdminTypes.Scalars['String']['input'];
}>;


export type FulfillmentOrderShowQuery = { result?: AdminTypes.Maybe<(
    Pick<AdminTypes.FulfillmentOrder, 'orderId' | 'orderName'>
    & { assignedLocation: { location?: AdminTypes.Maybe<(
        Pick<AdminTypes.Location, 'id'>
        & { token?: AdminTypes.Maybe<Pick<AdminTypes.Metafield, 'value'>>, clientId?: AdminTypes.Maybe<Pick<AdminTypes.Metafield, 'value'>> }
      )> }, destination?: AdminTypes.Maybe<Pick<AdminTypes.FulfillmentOrderDestination, 'address1' | 'address2' | 'city' | 'phone' | 'firstName' | 'lastName' | 'email'>>, lineItems: { nodes: Array<Pick<AdminTypes.FulfillmentOrderLineItem, 'sku' | 'totalQuantity'>> } }
  )> };

interface GeneratedQueryTypes {
  "#graphql\n  query FulfillmentOrderShow(\n    $id: ID!,\n    $tokenNamespace: String!,\n    $tokenKey: String!,\n    $clientIdNamespace: String!,\n    $clientIdKey: String!\n  ) {\n    result: fulfillmentOrder(id: $id) {\n      assignedLocation {\n        location {\n          id\n          token: metafield(namespace: $tokenNamespace, key: $tokenKey) {\n            value\n          }\n          clientId: metafield(namespace: $clientIdNamespace, key: $clientIdKey) {\n            value\n          }\n        }\n      }\n      orderId\n      orderName\n      destination {\n        address1\n        address2\n        city\n        phone\n        firstName\n        lastName\n        email\n      }\n      lineItems(first: 250) {\n        nodes {\n          sku\n          totalQuantity\n        }\n      }\n    }\n  }\n": {return: FulfillmentOrderShowQuery, variables: FulfillmentOrderShowQueryVariables},
}

interface GeneratedMutationTypes {
}
declare module '@shopify/admin-api-client' {
  type InputMaybe<T> = AdminTypes.InputMaybe<T>;
  interface AdminQueries extends GeneratedQueryTypes {}
  interface AdminMutations extends GeneratedMutationTypes {}
}
