/**
 * Every query string should start with "#graphql" to let the codegen script know it should generate the types
 * Alias every query operation with "result" to use the generic helper function
 * Example:
 * export const QUERY_VARIABLE_NAME =
	`#graphql
  query GetExampleQuery($id: ID!) {
    result: product(id: $id) {
      id
      }
  }`
 * 
 */
// Delete this line when you have your first exported query
export const deleteMeQuery = '';
