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

export const GET_FULFILLMENT_ORDER_DETAILS = `#graphql
  query FulfillmentOrderShow(
    $id: ID!,
    $tokenNamespace: String!,
    $tokenKey: String!,
    $clientIdNamespace: String!,
    $clientIdKey: String!
  ) {
    result: fulfillmentOrder(id: $id) {
      assignedLocation {
        location {
          id
          token: metafield(namespace: $tokenNamespace, key: $tokenKey) {
            value
          }
          clientId: metafield(namespace: $clientIdNamespace, key: $clientIdKey) {
            value
          }
        }
      }
      orderId
      orderName
      destination {
        address1
        address2
        city
        phone
        firstName
        lastName
        email
      }
      lineItems(first: 250) {
        nodes {
          sku
          totalQuantity
        }
      }
    }
  }
`;
