/**
 * Every mutation string should start with "#graphql" to let the codegen script know it should generate the types
 * Alias every mutation operation with "result" to use the generic helper function
 * Example:
 * export const MUTATION_VARIABLE_NAME =
	`#graphql
  mutation metafieldsSet($metafields: [MetafieldsSetInput!]!) {
    result: metafieldsSet(metafields: $metafields) {
      userErrors {
        field
        message
      }
    }
  }
`;
 * 
 */
// Delete this line when you have your first exported mutation
export const deleteMeMutation = '';
