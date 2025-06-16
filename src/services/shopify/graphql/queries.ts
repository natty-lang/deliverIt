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
    $id: ID!
    $tokenNamespace: String!
    $tokenKey: String!
    $clientIdNamespace: String!
    $clientIdKey: String!
    $shipmentKey: String = "shipment_data"
    $expressDeliveryToken: String!
    $expressDeliveryClientId: String!
  ) {
    result: fulfillmentOrder(id: $id) {
      id
      status
      requestStatus
      assignedLocation {
        location {
          legacyResourceId
          id
          legacyResourceId
          token: metafield(namespace: $tokenNamespace, key: $tokenKey) {
            value
          }
          clientId: metafield(namespace: $clientIdNamespace, key: $clientIdKey) {
            value
          }
          expressDeliveryToken: metafield(namespace: $tokenNamespace, key: $expressDeliveryToken) {
            value
          } 
          expressDeliveryClientId: metafield(namespace: $clientIdNamespace, key: $expressDeliveryClientId) {
            value
          }
        }
      }
      order {
        id
        shipmentData: metafield(namespace: $tokenNamespace, key: $shipmentKey) {
          value
        }
        shippingLines(first: 1) {
          nodes {
            source
            code
            title
          }
        }
      }
      order {
        id
        shipmentData: metafield(namespace: $tokenNamespace, key: $shipmentKey) {
          value
        }
        shippingLines(first: 1) {
          nodes {
            source
            code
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
          id
          sku
          totalQuantity
          lineItem {
            id
          }
        }
      }
    }
  }
`;

export const GET_ORDER_FOR_ADMIN = `#graphql
query GetOrder($id: ID!, $shipmentNamespace: String!, $shipmentKey: String!) {
  result: order(id: $id) {
    id
    name
    customer {
      id
      firstName
      lastName
    }
    shippingLine {
      title
    }
    shippingAddress {
      firstName
      lastName
      address1
      address2
      city
      phone
      country
      zip
      company
    }
    fulfillmentOrders(first: 250) {
      nodes {
        id
        requestStatus
        status
        assignedLocation {
          location {
            name
          }
        }
      }
    }
    shipmentData: metafield(namespace: $shipmentNamespace, key: $shipmentKey) {
      value
    }
  }
}`;

export const GET_FULFILLMENT_ORDERS_BY_ORDER_ID = `#graphql
  query FulfillmentOrdersByOrderId(
    $orderId: ID!
    $tokenNamespace: String!
    $tokenKey: String!
    $shipmentKey: String!
    $clientIdNamespace: String!
    $clientIdKey: String!
    $expressDeliveryToken: String!
    $expressDeliveryClientId: String!
  ) {
    result: order(id: $orderId) {
      id
      shippingLines(first: 50) {
        nodes {
          source
          code
          title
        }
      }
      shipmentData: metafield(namespace: $tokenNamespace, key: $shipmentKey) {
        value
      }
      fulfillmentOrders(first: 250, displayable: true) {
        nodes {
          status
          requestStatus
          id
          lineItems(first: 250) {
            nodes {
              id
              lineItem {
                id
              }
            }
          }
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
              expressDeliveryToken: metafield(namespace: $tokenNamespace, key: $expressDeliveryToken) {
                value
              }
              expressDeliveryClientId: metafield(namespace: $clientIdNamespace, key: $expressDeliveryClientId) {
                value
              }
            }
          }
        }
      }
    }
  }
`;
export const GET_FULFILLMENT_SERVICE = `#graphql
query ShopFulfillmentServices($tokenNamespace: String!, $tokenKey: String!, $clientIdNamespace: String!, $clientIdKey: String!, $expressToken: String!, $expressClientId: String!) {
  result: shop {
    fulfillmentServices{
      handle
      id
      location {
        id
        token: metafield(namespace: $tokenNamespace, key: $tokenKey) {
          value
        }
        clientId: metafield(namespace: $clientIdNamespace, key: $clientIdKey) {
          value
        }
        expressToken: metafield(namespace: $tokenNamespace, key: $expressToken) {
          value
        }
        expressClientId: metafield(namespace: $clientIdNamespace, key: $expressClientId) {
          value
        }
      }
    }
  }
}
`;
export const GET_LOCATION_METAFIELDS = `#graphql
query GetMetafieldDefinitions {
  result: metafieldDefinitions(first: 250, ownerType: LOCATION) {
    nodes {
      key
      namespace
      id
    }
  }
}`;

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
    fulfillmentOrders(first: 10) {
      nodes {
        id
        status
        requestStatus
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
            id
            sku
            totalQuantity
            lineItem {
              id
            }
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
            requestStatus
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

export const GET_3PL_FULFILLMENT_ORDERS_BY_ORDER_ID_AND_QUERY = `#graphql
query FulfillmentOrdersByOrderIdAndLocation($orderId: ID!, $query: String!) {
  result: order(id: $orderId) {
    id
    fulfillmentOrders(first: 250, displayable: true, query: $query) {
      nodes {
        id
      }
    }
  }
}
`;
