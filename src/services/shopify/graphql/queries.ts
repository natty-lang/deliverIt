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
export const GET_FULFILLMENT_ORDERS_BY_ORDER_ID = `#graphql
  query FulfillmentOrdersByOrderId($orderId: ID!, $tokenNamespace: String!, $tokenKey: String!, $shipmentKey: String!, $clientIdNamespace: String!, $clientIdKey: String!) {
    result: order(id: $orderId) {
      id
      shippingLines(first: 50) {
        nodes {
          source
          code
        }
      }
      shipmentData: metafield(namespace: $tokenNamespace, key: $shipmentKey) {
        value
      }
      fulfillmentOrders(first: 250, displayable: true) {
        nodes {
          id
          assignedLocation {
            location {
              id
              legacyResourceId
              token: metafield(namespace: $tokenNamespace, key: $tokenKey) {
                value
              }
              clientId: metafield(namespace: $clientIdNamespace, key: $clientIdKey) {
                value
              }
            }
          }
        }
      }
    }
  }
`;

export const GET_FULFILLMENT_DETAILS = `#graphql
query FulfillmentDetails($id: ID!, $tokenNamespace: String!, $tokenKey: String!, $clientIdNamespace: String!, $clientIdKey: String!, $orderMetafieldKey: String!) {
  result: fulfillment(id: $id) {
    id
    location {
      id
      token: metafield(namespace: $tokenNamespace, key: $tokenKey) {
        value
      }
      clientId: metafield(namespace: $clientIdNamespace, key: $clientIdKey) {
        value
      }
    }
    order {
      id
      shipmentData: metafield(namespace: $tokenKey, key: $orderMetafieldKey) {
        value
      }
      shippingLines(first: 50) {
        nodes {
          source
          code
        }
      }
    }
    fulfillmentOrders(first: 2) {
      nodes {
        id
        assignedLocation {
          location {
            id
            legacyResourceId
            token: metafield(namespace: $tokenNamespace, key: $tokenKey) {
              value
            }
            clientId: metafield(namespace: $clientIdNamespace, key: $clientIdKey) {
              value
            }
          }
        }
        lineItems(first: 250) {
          nodes {
            sku
            totalQuantity
          }
        }
      }
    }
  }
}`;

export const GET_FULFILLMENT_BY_ORDER_TAG = `#graphql
query FulfillmentByOrderTag($input: String!, $shipmentNamespace: String!, $shipmentKey: String!, $statusesNamespace: String!, $statusesKey: String!) {
  result: orders(first: 2, query: $input) {
    nodes {
      id
      shipmentData: metafield(namespace: $shipmentNamespace, key: $shipmentKey) {
        value
      }
      shipmentStatuses: metafield(namespace: $statusesNamespace, key: $statusesKey) {
        value
      }
      fulfillmentOrders(first: 250) {
        nodes {
            id
            fulfillments(first: 2) {
              nodes {
                id
              }
            }
          }
        }
      }
    }
  }`;
