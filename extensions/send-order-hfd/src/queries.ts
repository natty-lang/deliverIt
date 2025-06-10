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
