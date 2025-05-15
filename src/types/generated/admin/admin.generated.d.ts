/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable eslint-comments/no-unlimited-disable */
/* eslint-disable */
import type * as AdminTypes from './admin.types.js';

export type GetExampleQueryQueryVariables = AdminTypes.Exact<{
  id: AdminTypes.Scalars['ID']['input'];
}>;


export type GetExampleQueryQuery = { result?: AdminTypes.Maybe<Pick<AdminTypes.Product, 'id'>> };

interface GeneratedQueryTypes {
  "#graphql\n  query GetExampleQuery($id: ID!) {\n    result: product(id: $id) {\n      id\n      }\n  }": {return: GetExampleQueryQuery, variables: GetExampleQueryQueryVariables},
}

interface GeneratedMutationTypes {
}
declare module '@shopify/admin-api-client' {
  type InputMaybe<T> = AdminTypes.InputMaybe<T>;
  interface AdminQueries extends GeneratedQueryTypes {}
  interface AdminMutations extends GeneratedMutationTypes {}
}
