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
export const CREATE_FULFILLMENT_SERVICE = `#graphql
mutation FulfillmentServiceCreate($name: String!, $callbackUrl: URL!) {
  result: fulfillmentServiceCreate(name: $name, callbackUrl: $callbackUrl) {
    fulfillmentService {
      handle
      serviceName
      id
      callbackUrl
      location {
        id
        activatable
        fulfillmentService {
          handle
        }
        isFulfillmentService
        name
      }
    }
    userErrors {
      message
    }
  }
}`;
export const DELETE_FULFILLMENT_SERVICE = `#graphql
mutation FulfillmentServiceDelete($id: ID!) {
  result: fulfillmentServiceDelete(id: $id, inventoryAction: KEEP) {
    deletedId
    userErrors {
      message
    }
  }
}`;

export const UPDATE_FULFILLMENT_SERVICE = `#graphql
mutation FulfillmentServiceUpdate($id: ID!, $callbackUrl: URL!, $inventoryManagement: Boolean, $trackingSupport: Boolean) {
  result: fulfillmentServiceUpdate(id: $id, callbackUrl: $callbackUrl, inventoryManagement: $inventoryManagement, trackingSupport: $trackingSupport) {
    userErrors {
      message
    }
  }
}`;
export const CREATE_FULFILLMENT = `#graphql
mutation fulfillmentCreate($fulfillment: FulfillmentInput!) {
  result: fulfillmentCreate(fulfillment: $fulfillment) {
    fulfillment {
      id
      legacyResourceId
    }
    userErrors {
      message
    }
  }
}`;
export const SET_METAFIELD = `#graphql
mutation MetafieldsSet($metafields: [MetafieldsSetInput!]!) {
  result: metafieldsSet(metafields: $metafields) {
    userErrors {
      message
    }
  }
}`;
export const CREATE_METAFIELD_DEFINITION = `#graphql
mutation CreateMetafieldDefinition($definition: MetafieldDefinitionInput!) {
  result: metafieldDefinitionCreate(definition: $definition) {
    userErrors {
      message
    }
  }
}`;
export const ADD_TAGS = `#graphql
mutation AddTags($id: ID!, $tags: [String!]!) {
  result: tagsAdd(id: $id, tags: $tags) {
    node {
      id
    }
    userErrors {
      message
    }
  }
}`;
export const REQUEST_TO_FULFILL_3PL_FULFILLMENT_ORDER = `#graphql
mutation fulfillmentOrderSubmitFulfillmentRequest($id: ID!) {
  result: fulfillmentOrderSubmitFulfillmentRequest(id: $id) {
    userErrors {
      message
    }
  }
}`;
export const UPDATE_FULFILLMENT_INFO = `#graphql
mutation FulfillmentTrackingInfoUpdate($fulfillmentId: ID!, $trackingInfoInput: FulfillmentTrackingInput!, $notifyCustomer: Boolean) {
  result: fulfillmentTrackingInfoUpdate(fulfillmentId: $fulfillmentId, trackingInfoInput: $trackingInfoInput, notifyCustomer: $notifyCustomer) {
    userErrors {
      message
    }
  }
}`;

export const CREATE_FULFILLMENT_EVENT = `#graphql
mutation fulfillmentEventCreate($fulfillmentEvent: FulfillmentEventInput!) {
  result: fulfillmentEventCreate(fulfillmentEvent: $fulfillmentEvent) {
    userErrors {
      message
    }
  }
}`;
export const ACCEPT_FULFILLMENT_ORDER = `#graphql
mutation fulfillmentOrderAcceptFulfillmentRequest($id: ID!) {
  result: fulfillmentOrderAcceptFulfillmentRequest(id: $id) {
    fulfillmentOrder {
      fulfillments(first: 1) {
        nodes {
          id
        }
      }
    }
    userErrors {
      message
    }
  }
}`;
