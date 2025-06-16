/* eslint-disable eslint-comments/disable-enable-pair */
/* eslint-disable eslint-comments/no-unlimited-disable */
/* eslint-disable */
import type * as AdminTypes from './admin.types.js';

export type FulfillmentServiceCreateMutationVariables = AdminTypes.Exact<{
  name: AdminTypes.Scalars['String']['input'];
  callbackUrl: AdminTypes.Scalars['URL']['input'];
}>;


export type FulfillmentServiceCreateMutation = { result?: AdminTypes.Maybe<{ fulfillmentService?: AdminTypes.Maybe<(
      Pick<AdminTypes.FulfillmentService, 'handle' | 'serviceName' | 'id' | 'callbackUrl'>
      & { location?: AdminTypes.Maybe<(
        Pick<AdminTypes.Location, 'id' | 'activatable' | 'isFulfillmentService' | 'name'>
        & { fulfillmentService?: AdminTypes.Maybe<Pick<AdminTypes.FulfillmentService, 'handle'>> }
      )> }
    )>, userErrors: Array<Pick<AdminTypes.UserError, 'message'>> }> };

export type FulfillmentServiceDeleteMutationVariables = AdminTypes.Exact<{
  id: AdminTypes.Scalars['ID']['input'];
}>;


export type FulfillmentServiceDeleteMutation = { result?: AdminTypes.Maybe<(
    Pick<AdminTypes.FulfillmentServiceDeletePayload, 'deletedId'>
    & { userErrors: Array<Pick<AdminTypes.UserError, 'message'>> }
  )> };

export type FulfillmentServiceUpdateMutationVariables = AdminTypes.Exact<{
  id: AdminTypes.Scalars['ID']['input'];
  callbackUrl: AdminTypes.Scalars['URL']['input'];
  inventoryManagement?: AdminTypes.InputMaybe<AdminTypes.Scalars['Boolean']['input']>;
  trackingSupport?: AdminTypes.InputMaybe<AdminTypes.Scalars['Boolean']['input']>;
}>;


export type FulfillmentServiceUpdateMutation = { result?: AdminTypes.Maybe<{ userErrors: Array<Pick<AdminTypes.UserError, 'message'>> }> };

export type FulfillmentCreateMutationVariables = AdminTypes.Exact<{
  fulfillment: AdminTypes.FulfillmentInput;
}>;


export type FulfillmentCreateMutation = { result?: AdminTypes.Maybe<{ fulfillment?: AdminTypes.Maybe<Pick<AdminTypes.Fulfillment, 'id' | 'legacyResourceId'>>, userErrors: Array<Pick<AdminTypes.UserError, 'message'>> }> };

export type MetafieldsSetMutationVariables = AdminTypes.Exact<{
  metafields: Array<AdminTypes.MetafieldsSetInput> | AdminTypes.MetafieldsSetInput;
}>;


export type MetafieldsSetMutation = { result?: AdminTypes.Maybe<{ userErrors: Array<Pick<AdminTypes.MetafieldsSetUserError, 'message'>> }> };

export type CreateMetafieldDefinitionMutationVariables = AdminTypes.Exact<{
  definition: AdminTypes.MetafieldDefinitionInput;
}>;


export type CreateMetafieldDefinitionMutation = { result?: AdminTypes.Maybe<{ userErrors: Array<Pick<AdminTypes.MetafieldDefinitionCreateUserError, 'message'>> }> };

export type AddTagsMutationVariables = AdminTypes.Exact<{
  id: AdminTypes.Scalars['ID']['input'];
  tags: Array<AdminTypes.Scalars['String']['input']> | AdminTypes.Scalars['String']['input'];
}>;


export type AddTagsMutation = { result?: AdminTypes.Maybe<{ node?: AdminTypes.Maybe<Pick<AdminTypes.AbandonedCheckout, 'id'> | Pick<AdminTypes.AbandonedCheckoutLineItem, 'id'> | Pick<AdminTypes.Abandonment, 'id'> | Pick<AdminTypes.AddAllProductsOperation, 'id'> | Pick<AdminTypes.AdditionalFee, 'id'> | Pick<AdminTypes.App, 'id'> | Pick<AdminTypes.AppCatalog, 'id'> | Pick<AdminTypes.AppCredit, 'id'> | Pick<AdminTypes.AppInstallation, 'id'> | Pick<AdminTypes.AppPurchaseOneTime, 'id'> | Pick<AdminTypes.AppRevenueAttributionRecord, 'id'> | Pick<AdminTypes.AppSubscription, 'id'> | Pick<AdminTypes.AppUsageRecord, 'id'> | Pick<AdminTypes.Article, 'id'> | Pick<AdminTypes.BasicEvent, 'id'> | Pick<AdminTypes.Blog, 'id'> | Pick<AdminTypes.BulkOperation, 'id'> | Pick<AdminTypes.BusinessEntity, 'id'> | Pick<AdminTypes.CalculatedOrder, 'id'> | Pick<AdminTypes.CartTransform, 'id'> | Pick<AdminTypes.CashTrackingAdjustment, 'id'> | Pick<AdminTypes.CashTrackingSession, 'id'> | Pick<AdminTypes.CatalogCsvOperation, 'id'> | Pick<AdminTypes.Channel, 'id'> | Pick<AdminTypes.ChannelDefinition, 'id'> | Pick<AdminTypes.ChannelInformation, 'id'> | Pick<AdminTypes.CheckoutProfile, 'id'> | Pick<AdminTypes.Collection, 'id'> | Pick<AdminTypes.Comment, 'id'> | Pick<AdminTypes.CommentEvent, 'id'> | Pick<AdminTypes.Company, 'id'> | Pick<AdminTypes.CompanyAddress, 'id'> | Pick<AdminTypes.CompanyContact, 'id'> | Pick<AdminTypes.CompanyContactRole, 'id'> | Pick<AdminTypes.CompanyContactRoleAssignment, 'id'> | Pick<AdminTypes.CompanyLocation, 'id'> | Pick<AdminTypes.CompanyLocationCatalog, 'id'> | Pick<AdminTypes.CompanyLocationStaffMemberAssignment, 'id'> | Pick<AdminTypes.ConsentPolicy, 'id'> | Pick<AdminTypes.Customer, 'id'> | Pick<AdminTypes.CustomerAccountAppExtensionPage, 'id'> | Pick<AdminTypes.CustomerAccountNativePage, 'id'> | Pick<AdminTypes.CustomerPaymentMethod, 'id'> | Pick<AdminTypes.CustomerSegmentMembersQuery, 'id'> | Pick<AdminTypes.CustomerVisit, 'id'> | Pick<AdminTypes.DeliveryCarrierService, 'id'> | Pick<AdminTypes.DeliveryCondition, 'id'> | Pick<AdminTypes.DeliveryCountry, 'id'> | Pick<AdminTypes.DeliveryCustomization, 'id'> | Pick<AdminTypes.DeliveryLocationGroup, 'id'> | Pick<AdminTypes.DeliveryMethod, 'id'> | Pick<AdminTypes.DeliveryMethodDefinition, 'id'> | Pick<AdminTypes.DeliveryParticipant, 'id'> | Pick<AdminTypes.DeliveryProfile, 'id'> | Pick<AdminTypes.DeliveryProfileItem, 'id'> | Pick<AdminTypes.DeliveryPromiseParticipant, 'id'> | Pick<AdminTypes.DeliveryPromiseProvider, 'id'> | Pick<AdminTypes.DeliveryProvince, 'id'> | Pick<AdminTypes.DeliveryRateDefinition, 'id'> | Pick<AdminTypes.DeliveryZone, 'id'> | Pick<AdminTypes.DiscountAutomaticBxgy, 'id'> | Pick<AdminTypes.DiscountAutomaticNode, 'id'> | Pick<AdminTypes.DiscountCodeNode, 'id'> | Pick<AdminTypes.DiscountNode, 'id'> | Pick<AdminTypes.DiscountRedeemCodeBulkCreation, 'id'> | Pick<AdminTypes.Domain, 'id'> | Pick<AdminTypes.DraftOrder, 'id'> | Pick<AdminTypes.DraftOrderLineItem, 'id'> | Pick<AdminTypes.DraftOrderTag, 'id'> | Pick<AdminTypes.Duty, 'id'> | Pick<AdminTypes.ExchangeLineItem, 'id'> | Pick<AdminTypes.ExchangeV2, 'id'> | Pick<AdminTypes.ExternalVideo, 'id'> | Pick<AdminTypes.Fulfillment, 'id'> | Pick<AdminTypes.FulfillmentConstraintRule, 'id'> | Pick<AdminTypes.FulfillmentEvent, 'id'> | Pick<AdminTypes.FulfillmentHold, 'id'> | Pick<AdminTypes.FulfillmentLineItem, 'id'> | Pick<AdminTypes.FulfillmentOrder, 'id'> | Pick<AdminTypes.FulfillmentOrderDestination, 'id'> | Pick<AdminTypes.FulfillmentOrderLineItem, 'id'> | Pick<AdminTypes.FulfillmentOrderMerchantRequest, 'id'> | Pick<AdminTypes.GenericFile, 'id'> | Pick<AdminTypes.GiftCard, 'id'> | Pick<AdminTypes.GiftCardCreditTransaction, 'id'> | Pick<AdminTypes.GiftCardDebitTransaction, 'id'> | Pick<AdminTypes.InventoryAdjustmentGroup, 'id'> | Pick<AdminTypes.InventoryItem, 'id'> | Pick<AdminTypes.InventoryItemMeasurement, 'id'> | Pick<AdminTypes.InventoryLevel, 'id'> | Pick<AdminTypes.InventoryQuantity, 'id'> | Pick<AdminTypes.LineItem, 'id'> | Pick<AdminTypes.LineItemGroup, 'id'> | Pick<AdminTypes.Location, 'id'> | Pick<AdminTypes.MailingAddress, 'id'> | Pick<AdminTypes.Market, 'id'> | Pick<AdminTypes.MarketCatalog, 'id'> | Pick<AdminTypes.MarketRegionCountry, 'id'> | Pick<AdminTypes.MarketWebPresence, 'id'> | Pick<AdminTypes.MarketingActivity, 'id'> | Pick<AdminTypes.MarketingEvent, 'id'> | Pick<AdminTypes.MediaImage, 'id'> | Pick<AdminTypes.Menu, 'id'> | Pick<AdminTypes.Metafield, 'id'> | Pick<AdminTypes.MetafieldDefinition, 'id'> | Pick<AdminTypes.Metaobject, 'id'> | Pick<AdminTypes.MetaobjectDefinition, 'id'> | Pick<AdminTypes.Model3d, 'id'> | Pick<AdminTypes.OnlineStoreTheme, 'id'> | Pick<AdminTypes.Order, 'id'> | Pick<AdminTypes.OrderAdjustment, 'id'> | Pick<AdminTypes.OrderDisputeSummary, 'id'> | Pick<AdminTypes.OrderTransaction, 'id'> | Pick<AdminTypes.Page, 'id'> | Pick<AdminTypes.PaymentCustomization, 'id'> | Pick<AdminTypes.PaymentMandate, 'id'> | Pick<AdminTypes.PaymentSchedule, 'id'> | Pick<AdminTypes.PaymentTerms, 'id'> | Pick<AdminTypes.PaymentTermsTemplate, 'id'> | Pick<AdminTypes.PriceList, 'id'> | Pick<AdminTypes.PriceRule, 'id'> | Pick<AdminTypes.PriceRuleDiscountCode, 'id'> | Pick<AdminTypes.Product, 'id'> | Pick<AdminTypes.ProductBundleOperation, 'id'> | Pick<AdminTypes.ProductDeleteOperation, 'id'> | Pick<AdminTypes.ProductDuplicateOperation, 'id'> | Pick<AdminTypes.ProductFeed, 'id'> | Pick<AdminTypes.ProductOption, 'id'> | Pick<AdminTypes.ProductOptionValue, 'id'> | Pick<AdminTypes.ProductSetOperation, 'id'> | Pick<AdminTypes.ProductTaxonomyNode, 'id'> | Pick<AdminTypes.ProductVariant, 'id'> | Pick<AdminTypes.ProductVariantComponent, 'id'> | Pick<AdminTypes.Publication, 'id'> | Pick<AdminTypes.PublicationResourceOperation, 'id'> | Pick<AdminTypes.QuantityPriceBreak, 'id'> | Pick<AdminTypes.Refund, 'id'> | Pick<AdminTypes.RefundShippingLine, 'id'> | Pick<AdminTypes.Return, 'id'> | Pick<AdminTypes.ReturnLineItem, 'id'> | Pick<AdminTypes.ReturnableFulfillment, 'id'> | Pick<AdminTypes.ReverseDelivery, 'id'> | Pick<AdminTypes.ReverseDeliveryLineItem, 'id'> | Pick<AdminTypes.ReverseFulfillmentOrder, 'id'> | Pick<AdminTypes.ReverseFulfillmentOrderDisposition, 'id'> | Pick<AdminTypes.ReverseFulfillmentOrderLineItem, 'id'> | Pick<AdminTypes.SaleAdditionalFee, 'id'> | Pick<AdminTypes.SavedSearch, 'id'> | Pick<AdminTypes.ScriptTag, 'id'> | Pick<AdminTypes.Segment, 'id'> | Pick<AdminTypes.SellingPlan, 'id'> | Pick<AdminTypes.SellingPlanGroup, 'id'> | Pick<AdminTypes.ServerPixel, 'id'> | Pick<AdminTypes.Shop, 'id'> | Pick<AdminTypes.ShopAddress, 'id'> | Pick<AdminTypes.ShopPolicy, 'id'> | Pick<AdminTypes.ShopifyPaymentsAccount, 'id'> | Pick<AdminTypes.ShopifyPaymentsBalanceTransaction, 'id'> | Pick<AdminTypes.ShopifyPaymentsBankAccount, 'id'> | Pick<AdminTypes.ShopifyPaymentsDispute, 'id'> | Pick<AdminTypes.ShopifyPaymentsDisputeEvidence, 'id'> | Pick<AdminTypes.ShopifyPaymentsDisputeFileUpload, 'id'> | Pick<AdminTypes.ShopifyPaymentsDisputeFulfillment, 'id'> | Pick<AdminTypes.ShopifyPaymentsPayout, 'id'> | Pick<AdminTypes.ShopifyPaymentsVerification, 'id'> | Pick<AdminTypes.StaffMember, 'id'> | Pick<AdminTypes.StandardMetafieldDefinitionTemplate, 'id'> | Pick<AdminTypes.StoreCreditAccount, 'id'> | Pick<AdminTypes.StoreCreditAccountCreditTransaction, 'id'> | Pick<AdminTypes.StoreCreditAccountDebitRevertTransaction, 'id'> | Pick<AdminTypes.StoreCreditAccountDebitTransaction, 'id'> | Pick<AdminTypes.StorefrontAccessToken, 'id'> | Pick<AdminTypes.SubscriptionBillingAttempt, 'id'> | Pick<AdminTypes.SubscriptionContract, 'id'> | Pick<AdminTypes.SubscriptionDraft, 'id'> | Pick<AdminTypes.TaxonomyAttribute, 'id'> | Pick<AdminTypes.TaxonomyCategory, 'id'> | Pick<AdminTypes.TaxonomyChoiceListAttribute, 'id'> | Pick<AdminTypes.TaxonomyMeasurementAttribute, 'id'> | Pick<AdminTypes.TaxonomyValue, 'id'> | Pick<AdminTypes.TenderTransaction, 'id'> | Pick<AdminTypes.TransactionFee, 'id'> | Pick<AdminTypes.UnverifiedReturnLineItem, 'id'> | Pick<AdminTypes.UrlRedirect, 'id'> | Pick<AdminTypes.UrlRedirectImport, 'id'> | Pick<AdminTypes.Validation, 'id'> | Pick<AdminTypes.Video, 'id'> | Pick<AdminTypes.WebPixel, 'id'> | Pick<AdminTypes.WebPresence, 'id'> | Pick<AdminTypes.WebhookSubscription, 'id'>>, userErrors: Array<Pick<AdminTypes.UserError, 'message'>> }> };

export type FulfillmentOrderSubmitFulfillmentRequestMutationVariables = AdminTypes.Exact<{
  id: AdminTypes.Scalars['ID']['input'];
}>;


export type FulfillmentOrderSubmitFulfillmentRequestMutation = { result?: AdminTypes.Maybe<{ userErrors: Array<Pick<AdminTypes.UserError, 'message'>> }> };

export type FulfillmentTrackingInfoUpdateMutationVariables = AdminTypes.Exact<{
  fulfillmentId: AdminTypes.Scalars['ID']['input'];
  trackingInfoInput: AdminTypes.FulfillmentTrackingInput;
  notifyCustomer?: AdminTypes.InputMaybe<AdminTypes.Scalars['Boolean']['input']>;
}>;


export type FulfillmentTrackingInfoUpdateMutation = { result?: AdminTypes.Maybe<{ userErrors: Array<Pick<AdminTypes.UserError, 'message'>> }> };

export type FulfillmentEventCreateMutationVariables = AdminTypes.Exact<{
  fulfillmentEvent: AdminTypes.FulfillmentEventInput;
}>;


export type FulfillmentEventCreateMutation = { result?: AdminTypes.Maybe<{ userErrors: Array<Pick<AdminTypes.UserError, 'message'>> }> };

export type FulfillmentOrderAcceptFulfillmentRequestMutationVariables = AdminTypes.Exact<{
  id: AdminTypes.Scalars['ID']['input'];
}>;


export type FulfillmentOrderAcceptFulfillmentRequestMutation = { result?: AdminTypes.Maybe<{ fulfillmentOrder?: AdminTypes.Maybe<{ fulfillments: { nodes: Array<Pick<AdminTypes.Fulfillment, 'id'>> } }>, userErrors: Array<Pick<AdminTypes.UserError, 'message'>> }> };

export type FulfillmentOrderShowQueryVariables = AdminTypes.Exact<{
  id: AdminTypes.Scalars['ID']['input'];
  tokenNamespace: AdminTypes.Scalars['String']['input'];
  tokenKey: AdminTypes.Scalars['String']['input'];
  clientIdNamespace: AdminTypes.Scalars['String']['input'];
  clientIdKey: AdminTypes.Scalars['String']['input'];
  shipmentKey?: AdminTypes.InputMaybe<AdminTypes.Scalars['String']['input']>;
  expressDeliveryToken: AdminTypes.Scalars['String']['input'];
  expressDeliveryClientId: AdminTypes.Scalars['String']['input'];
}>;


export type FulfillmentOrderShowQuery = { result?: AdminTypes.Maybe<(
    Pick<AdminTypes.FulfillmentOrder, 'id' | 'status' | 'requestStatus' | 'orderId' | 'orderName'>
    & { assignedLocation: { location?: AdminTypes.Maybe<(
        Pick<AdminTypes.Location, 'legacyResourceId' | 'id'>
        & { token?: AdminTypes.Maybe<Pick<AdminTypes.Metafield, 'value'>>, clientId?: AdminTypes.Maybe<Pick<AdminTypes.Metafield, 'value'>>, expressDeliveryToken?: AdminTypes.Maybe<Pick<AdminTypes.Metafield, 'value'>>, expressDeliveryClientId?: AdminTypes.Maybe<Pick<AdminTypes.Metafield, 'value'>> }
      )> }, order: (
      Pick<AdminTypes.Order, 'id'>
      & { shipmentData?: AdminTypes.Maybe<Pick<AdminTypes.Metafield, 'value'>>, shippingLines: { nodes: Array<Pick<AdminTypes.ShippingLine, 'source' | 'code' | 'title'>> } }
    ), destination?: AdminTypes.Maybe<Pick<AdminTypes.FulfillmentOrderDestination, 'address1' | 'address2' | 'city' | 'phone' | 'firstName' | 'lastName' | 'email'>>, lineItems: { nodes: Array<(
        Pick<AdminTypes.FulfillmentOrderLineItem, 'id' | 'sku' | 'totalQuantity'>
        & { lineItem: Pick<AdminTypes.LineItem, 'id'> }
      )> } }
  )> };

export type GetOrderQueryVariables = AdminTypes.Exact<{
  id: AdminTypes.Scalars['ID']['input'];
  shipmentNamespace: AdminTypes.Scalars['String']['input'];
  shipmentKey: AdminTypes.Scalars['String']['input'];
}>;


export type GetOrderQuery = { result?: AdminTypes.Maybe<(
    Pick<AdminTypes.Order, 'id' | 'name'>
    & { customer?: AdminTypes.Maybe<Pick<AdminTypes.Customer, 'id' | 'firstName' | 'lastName'>>, shippingLine?: AdminTypes.Maybe<Pick<AdminTypes.ShippingLine, 'title'>>, shippingAddress?: AdminTypes.Maybe<Pick<AdminTypes.MailingAddress, 'firstName' | 'lastName' | 'address1' | 'address2' | 'city' | 'phone' | 'country' | 'zip' | 'company'>>, fulfillmentOrders: { nodes: Array<(
        Pick<AdminTypes.FulfillmentOrder, 'id' | 'requestStatus' | 'status'>
        & { assignedLocation: { location?: AdminTypes.Maybe<Pick<AdminTypes.Location, 'name'>> } }
      )> }, shipmentData?: AdminTypes.Maybe<Pick<AdminTypes.Metafield, 'value'>> }
  )> };

export type FulfillmentOrdersByOrderIdQueryVariables = AdminTypes.Exact<{
  orderId: AdminTypes.Scalars['ID']['input'];
  tokenNamespace: AdminTypes.Scalars['String']['input'];
  tokenKey: AdminTypes.Scalars['String']['input'];
  shipmentKey: AdminTypes.Scalars['String']['input'];
  clientIdNamespace: AdminTypes.Scalars['String']['input'];
  clientIdKey: AdminTypes.Scalars['String']['input'];
  expressDeliveryToken: AdminTypes.Scalars['String']['input'];
  expressDeliveryClientId: AdminTypes.Scalars['String']['input'];
}>;


export type FulfillmentOrdersByOrderIdQuery = { result?: AdminTypes.Maybe<(
    Pick<AdminTypes.Order, 'id'>
    & { shippingLines: { nodes: Array<Pick<AdminTypes.ShippingLine, 'source' | 'code' | 'title'>> }, shipmentData?: AdminTypes.Maybe<Pick<AdminTypes.Metafield, 'value'>>, fulfillmentOrders: { nodes: Array<(
        Pick<AdminTypes.FulfillmentOrder, 'status' | 'requestStatus' | 'id'>
        & { lineItems: { nodes: Array<(
            Pick<AdminTypes.FulfillmentOrderLineItem, 'id'>
            & { lineItem: Pick<AdminTypes.LineItem, 'id'> }
          )> }, assignedLocation: { location?: AdminTypes.Maybe<(
            Pick<AdminTypes.Location, 'id' | 'legacyResourceId'>
            & { token?: AdminTypes.Maybe<Pick<AdminTypes.Metafield, 'value'>>, clientId?: AdminTypes.Maybe<Pick<AdminTypes.Metafield, 'value'>>, expressDeliveryToken?: AdminTypes.Maybe<Pick<AdminTypes.Metafield, 'value'>>, expressDeliveryClientId?: AdminTypes.Maybe<Pick<AdminTypes.Metafield, 'value'>> }
          )> } }
      )> } }
  )> };

export type ShopFulfillmentServicesQueryVariables = AdminTypes.Exact<{
  tokenNamespace: AdminTypes.Scalars['String']['input'];
  tokenKey: AdminTypes.Scalars['String']['input'];
  clientIdNamespace: AdminTypes.Scalars['String']['input'];
  clientIdKey: AdminTypes.Scalars['String']['input'];
  expressToken: AdminTypes.Scalars['String']['input'];
  expressClientId: AdminTypes.Scalars['String']['input'];
}>;


export type ShopFulfillmentServicesQuery = { result: { fulfillmentServices: Array<(
      Pick<AdminTypes.FulfillmentService, 'handle' | 'id'>
      & { location?: AdminTypes.Maybe<(
        Pick<AdminTypes.Location, 'id'>
        & { token?: AdminTypes.Maybe<Pick<AdminTypes.Metafield, 'value'>>, clientId?: AdminTypes.Maybe<Pick<AdminTypes.Metafield, 'value'>>, expressToken?: AdminTypes.Maybe<Pick<AdminTypes.Metafield, 'value'>>, expressClientId?: AdminTypes.Maybe<Pick<AdminTypes.Metafield, 'value'>> }
      )> }
    )> } };

export type GetMetafieldDefinitionsQueryVariables = AdminTypes.Exact<{ [key: string]: never; }>;


export type GetMetafieldDefinitionsQuery = { result: { nodes: Array<Pick<AdminTypes.MetafieldDefinition, 'key' | 'namespace' | 'id'>> } };

export type FulfillmentDetailsQueryVariables = AdminTypes.Exact<{
  id: AdminTypes.Scalars['ID']['input'];
  tokenNamespace: AdminTypes.Scalars['String']['input'];
  tokenKey: AdminTypes.Scalars['String']['input'];
  clientIdNamespace: AdminTypes.Scalars['String']['input'];
  clientIdKey: AdminTypes.Scalars['String']['input'];
  orderMetafieldKey: AdminTypes.Scalars['String']['input'];
}>;


export type FulfillmentDetailsQuery = { result?: AdminTypes.Maybe<(
    Pick<AdminTypes.Fulfillment, 'id'>
    & { location?: AdminTypes.Maybe<(
      Pick<AdminTypes.Location, 'id'>
      & { token?: AdminTypes.Maybe<Pick<AdminTypes.Metafield, 'value'>>, clientId?: AdminTypes.Maybe<Pick<AdminTypes.Metafield, 'value'>> }
    )>, order: (
      Pick<AdminTypes.Order, 'id'>
      & { shipmentData?: AdminTypes.Maybe<Pick<AdminTypes.Metafield, 'value'>>, shippingLines: { nodes: Array<Pick<AdminTypes.ShippingLine, 'source' | 'code'>> } }
    ), fulfillmentOrders: { nodes: Array<(
        Pick<AdminTypes.FulfillmentOrder, 'id' | 'status' | 'requestStatus'>
        & { assignedLocation: { location?: AdminTypes.Maybe<(
            Pick<AdminTypes.Location, 'id' | 'legacyResourceId'>
            & { token?: AdminTypes.Maybe<Pick<AdminTypes.Metafield, 'value'>>, clientId?: AdminTypes.Maybe<Pick<AdminTypes.Metafield, 'value'>> }
          )> }, lineItems: { nodes: Array<(
            Pick<AdminTypes.FulfillmentOrderLineItem, 'id' | 'sku' | 'totalQuantity'>
            & { lineItem: Pick<AdminTypes.LineItem, 'id'> }
          )> } }
      )> } }
  )> };

export type FulfillmentByOrderTagQueryVariables = AdminTypes.Exact<{
  input: AdminTypes.Scalars['String']['input'];
  shipmentNamespace: AdminTypes.Scalars['String']['input'];
  shipmentKey: AdminTypes.Scalars['String']['input'];
  statusesNamespace: AdminTypes.Scalars['String']['input'];
  statusesKey: AdminTypes.Scalars['String']['input'];
}>;


export type FulfillmentByOrderTagQuery = { result: { nodes: Array<(
      Pick<AdminTypes.Order, 'id'>
      & { shipmentData?: AdminTypes.Maybe<Pick<AdminTypes.Metafield, 'value'>>, shipmentStatuses?: AdminTypes.Maybe<Pick<AdminTypes.Metafield, 'value'>>, fulfillmentOrders: { nodes: Array<(
          Pick<AdminTypes.FulfillmentOrder, 'id' | 'requestStatus'>
          & { fulfillments: { nodes: Array<Pick<AdminTypes.Fulfillment, 'id'>> } }
        )> } }
    )> } };

export type FulfillmentOrdersByOrderIdAndLocationQueryVariables = AdminTypes.Exact<{
  orderId: AdminTypes.Scalars['ID']['input'];
  query: AdminTypes.Scalars['String']['input'];
}>;


export type FulfillmentOrdersByOrderIdAndLocationQuery = { result?: AdminTypes.Maybe<(
    Pick<AdminTypes.Order, 'id'>
    & { fulfillmentOrders: { nodes: Array<Pick<AdminTypes.FulfillmentOrder, 'id'>> } }
  )> };

interface GeneratedQueryTypes {
  "#graphql\n  query FulfillmentOrderShow(\n    $id: ID!\n    $tokenNamespace: String!\n    $tokenKey: String!\n    $clientIdNamespace: String!\n    $clientIdKey: String!\n    $shipmentKey: String = \"shipment_data\"\n    $expressDeliveryToken: String!\n    $expressDeliveryClientId: String!\n  ) {\n    result: fulfillmentOrder(id: $id) {\n      id\n      status\n      requestStatus\n      assignedLocation {\n        location {\n          legacyResourceId\n          id\n          legacyResourceId\n          token: metafield(namespace: $tokenNamespace, key: $tokenKey) {\n            value\n          }\n          clientId: metafield(namespace: $clientIdNamespace, key: $clientIdKey) {\n            value\n          }\n          expressDeliveryToken: metafield(namespace: $tokenNamespace, key: $expressDeliveryToken) {\n            value\n          } \n          expressDeliveryClientId: metafield(namespace: $clientIdNamespace, key: $expressDeliveryClientId) {\n            value\n          }\n        }\n      }\n      order {\n        id\n        shipmentData: metafield(namespace: $tokenNamespace, key: $shipmentKey) {\n          value\n        }\n        shippingLines(first: 1) {\n          nodes {\n            source\n            code\n            title\n          }\n        }\n      }\n      order {\n        id\n        shipmentData: metafield(namespace: $tokenNamespace, key: $shipmentKey) {\n          value\n        }\n        shippingLines(first: 1) {\n          nodes {\n            source\n            code\n          }\n        }\n      }\n      orderId\n      orderName\n      destination {\n        address1\n        address2\n        city\n        phone\n        firstName\n        lastName\n        email\n      }\n      \n      lineItems(first: 250) {\n        nodes {\n          id\n          sku\n          totalQuantity\n          lineItem {\n            id\n          }\n        }\n      }\n    }\n  }\n": {return: FulfillmentOrderShowQuery, variables: FulfillmentOrderShowQueryVariables},
  "#graphql\nquery GetOrder($id: ID!, $shipmentNamespace: String!, $shipmentKey: String!) {\n  result: order(id: $id) {\n    id\n    name\n    customer {\n      id\n      firstName\n      lastName\n    }\n    shippingLine {\n      title\n    }\n    shippingAddress {\n      firstName\n      lastName\n      address1\n      address2\n      city\n      phone\n      country\n      zip\n      company\n    }\n    fulfillmentOrders(first: 250) {\n      nodes {\n        id\n        requestStatus\n        status\n        assignedLocation {\n          location {\n            name\n          }\n        }\n      }\n    }\n    shipmentData: metafield(namespace: $shipmentNamespace, key: $shipmentKey) {\n      value\n    }\n  }\n}": {return: GetOrderQuery, variables: GetOrderQueryVariables},
  "#graphql\n  query FulfillmentOrdersByOrderId(\n    $orderId: ID!\n    $tokenNamespace: String!\n    $tokenKey: String!\n    $shipmentKey: String!\n    $clientIdNamespace: String!\n    $clientIdKey: String!\n    $expressDeliveryToken: String!\n    $expressDeliveryClientId: String!\n  ) {\n    result: order(id: $orderId) {\n      id\n      shippingLines(first: 50) {\n        nodes {\n          source\n          code\n          title\n        }\n      }\n      shipmentData: metafield(namespace: $tokenNamespace, key: $shipmentKey) {\n        value\n      }\n      fulfillmentOrders(first: 250, displayable: true) {\n        nodes {\n          status\n          requestStatus\n          id\n          lineItems(first: 250) {\n            nodes {\n              id\n              lineItem {\n                id\n              }\n            }\n          }\n          id\n          assignedLocation {\n            location {\n              id\n              legacyResourceId\n              token: metafield(namespace: $tokenNamespace, key: $tokenKey) {\n                value\n              }\n              clientId: metafield(namespace: $clientIdNamespace, key: $clientIdKey) {\n                value\n              }\n              expressDeliveryToken: metafield(namespace: $tokenNamespace, key: $expressDeliveryToken) {\n                value\n              }\n              expressDeliveryClientId: metafield(namespace: $clientIdNamespace, key: $expressDeliveryClientId) {\n                value\n              }\n            }\n          }\n        }\n      }\n    }\n  }\n": {return: FulfillmentOrdersByOrderIdQuery, variables: FulfillmentOrdersByOrderIdQueryVariables},
  "#graphql\nquery ShopFulfillmentServices($tokenNamespace: String!, $tokenKey: String!, $clientIdNamespace: String!, $clientIdKey: String!, $expressToken: String!, $expressClientId: String!) {\n  result: shop {\n    fulfillmentServices{\n      handle\n      id\n      location {\n        id\n        token: metafield(namespace: $tokenNamespace, key: $tokenKey) {\n          value\n        }\n        clientId: metafield(namespace: $clientIdNamespace, key: $clientIdKey) {\n          value\n        }\n        expressToken: metafield(namespace: $tokenNamespace, key: $expressToken) {\n          value\n        }\n        expressClientId: metafield(namespace: $clientIdNamespace, key: $expressClientId) {\n          value\n        }\n      }\n    }\n  }\n}\n": {return: ShopFulfillmentServicesQuery, variables: ShopFulfillmentServicesQueryVariables},
  "#graphql\nquery GetMetafieldDefinitions {\n  result: metafieldDefinitions(first: 250, ownerType: LOCATION) {\n    nodes {\n      key\n      namespace\n      id\n    }\n  }\n}": {return: GetMetafieldDefinitionsQuery, variables: GetMetafieldDefinitionsQueryVariables},
  "#graphql\nquery FulfillmentDetails($id: ID!, $tokenNamespace: String!, $tokenKey: String!, $clientIdNamespace: String!, $clientIdKey: String!, $orderMetafieldKey: String!) {\n  result: fulfillment(id: $id) {\n    id\n    location {\n      id\n      token: metafield(namespace: $tokenNamespace, key: $tokenKey) {\n        value\n      }\n      clientId: metafield(namespace: $clientIdNamespace, key: $clientIdKey) {\n        value\n      }\n    }\n    order {\n      id\n      shipmentData: metafield(namespace: $tokenKey, key: $orderMetafieldKey) {\n        value\n      }\n      shippingLines(first: 50) {\n        nodes {\n          source\n          code\n        }\n      }\n    }\n    fulfillmentOrders(first: 10) {\n      nodes {\n        id\n        status\n        requestStatus\n        assignedLocation {\n          location {\n            id\n            legacyResourceId\n            token: metafield(namespace: $tokenNamespace, key: $tokenKey) {\n              value\n            }\n            clientId: metafield(namespace: $clientIdNamespace, key: $clientIdKey) {\n              value\n            }\n          }\n        }\n        lineItems(first: 250) {\n          nodes {\n            id\n            sku\n            totalQuantity\n            lineItem {\n              id\n            }\n          }\n        }\n      }\n    }\n  }\n}": {return: FulfillmentDetailsQuery, variables: FulfillmentDetailsQueryVariables},
  "#graphql\nquery FulfillmentByOrderTag($input: String!, $shipmentNamespace: String!, $shipmentKey: String!, $statusesNamespace: String!, $statusesKey: String!) {\n  result: orders(first: 2, query: $input) {\n    nodes {\n      id\n      shipmentData: metafield(namespace: $shipmentNamespace, key: $shipmentKey) {\n        value\n      }\n      shipmentStatuses: metafield(namespace: $statusesNamespace, key: $statusesKey) {\n        value\n      }\n      fulfillmentOrders(first: 250) {\n        nodes {\n            id\n            requestStatus\n            fulfillments(first: 2) {\n              nodes {\n                id\n              }\n            }\n          }\n        }\n      }\n    }\n  }": {return: FulfillmentByOrderTagQuery, variables: FulfillmentByOrderTagQueryVariables},
  "#graphql\nquery FulfillmentOrdersByOrderIdAndLocation($orderId: ID!, $query: String!) {\n  result: order(id: $orderId) {\n    id\n    fulfillmentOrders(first: 250, displayable: true, query: $query) {\n      nodes {\n        id\n      }\n    }\n  }\n}\n": {return: FulfillmentOrdersByOrderIdAndLocationQuery, variables: FulfillmentOrdersByOrderIdAndLocationQueryVariables},
}

interface GeneratedMutationTypes {
  "#graphql\nmutation FulfillmentServiceCreate($name: String!, $callbackUrl: URL!) {\n  result: fulfillmentServiceCreate(name: $name, callbackUrl: $callbackUrl) {\n    fulfillmentService {\n      handle\n      serviceName\n      id\n      callbackUrl\n      location {\n        id\n        activatable\n        fulfillmentService {\n          handle\n        }\n        isFulfillmentService\n        name\n      }\n    }\n    userErrors {\n      message\n    }\n  }\n}": {return: FulfillmentServiceCreateMutation, variables: FulfillmentServiceCreateMutationVariables},
  "#graphql\nmutation FulfillmentServiceDelete($id: ID!) {\n  result: fulfillmentServiceDelete(id: $id, inventoryAction: KEEP) {\n    deletedId\n    userErrors {\n      message\n    }\n  }\n}": {return: FulfillmentServiceDeleteMutation, variables: FulfillmentServiceDeleteMutationVariables},
  "#graphql\nmutation FulfillmentServiceUpdate($id: ID!, $callbackUrl: URL!, $inventoryManagement: Boolean, $trackingSupport: Boolean) {\n  result: fulfillmentServiceUpdate(id: $id, callbackUrl: $callbackUrl, inventoryManagement: $inventoryManagement, trackingSupport: $trackingSupport) {\n    userErrors {\n      message\n    }\n  }\n}": {return: FulfillmentServiceUpdateMutation, variables: FulfillmentServiceUpdateMutationVariables},
  "#graphql\nmutation fulfillmentCreate($fulfillment: FulfillmentInput!) {\n  result: fulfillmentCreate(fulfillment: $fulfillment) {\n    fulfillment {\n      id\n      legacyResourceId\n    }\n    userErrors {\n      message\n    }\n  }\n}": {return: FulfillmentCreateMutation, variables: FulfillmentCreateMutationVariables},
  "#graphql\nmutation MetafieldsSet($metafields: [MetafieldsSetInput!]!) {\n  result: metafieldsSet(metafields: $metafields) {\n    userErrors {\n      message\n    }\n  }\n}": {return: MetafieldsSetMutation, variables: MetafieldsSetMutationVariables},
  "#graphql\nmutation CreateMetafieldDefinition($definition: MetafieldDefinitionInput!) {\n  result: metafieldDefinitionCreate(definition: $definition) {\n    userErrors {\n      message\n    }\n  }\n}": {return: CreateMetafieldDefinitionMutation, variables: CreateMetafieldDefinitionMutationVariables},
  "#graphql\nmutation AddTags($id: ID!, $tags: [String!]!) {\n  result: tagsAdd(id: $id, tags: $tags) {\n    node {\n      id\n    }\n    userErrors {\n      message\n    }\n  }\n}": {return: AddTagsMutation, variables: AddTagsMutationVariables},
  "#graphql\nmutation fulfillmentOrderSubmitFulfillmentRequest($id: ID!) {\n  result: fulfillmentOrderSubmitFulfillmentRequest(id: $id) {\n    userErrors {\n      message\n    }\n  }\n}": {return: FulfillmentOrderSubmitFulfillmentRequestMutation, variables: FulfillmentOrderSubmitFulfillmentRequestMutationVariables},
  "#graphql\nmutation FulfillmentTrackingInfoUpdate($fulfillmentId: ID!, $trackingInfoInput: FulfillmentTrackingInput!, $notifyCustomer: Boolean) {\n  result: fulfillmentTrackingInfoUpdate(fulfillmentId: $fulfillmentId, trackingInfoInput: $trackingInfoInput, notifyCustomer: $notifyCustomer) {\n    userErrors {\n      message\n    }\n  }\n}": {return: FulfillmentTrackingInfoUpdateMutation, variables: FulfillmentTrackingInfoUpdateMutationVariables},
  "#graphql\nmutation fulfillmentEventCreate($fulfillmentEvent: FulfillmentEventInput!) {\n  result: fulfillmentEventCreate(fulfillmentEvent: $fulfillmentEvent) {\n    userErrors {\n      message\n    }\n  }\n}": {return: FulfillmentEventCreateMutation, variables: FulfillmentEventCreateMutationVariables},
  "#graphql\nmutation fulfillmentOrderAcceptFulfillmentRequest($id: ID!) {\n  result: fulfillmentOrderAcceptFulfillmentRequest(id: $id) {\n    fulfillmentOrder {\n      fulfillments(first: 1) {\n        nodes {\n          id\n        }\n      }\n    }\n    userErrors {\n      message\n    }\n  }\n}": {return: FulfillmentOrderAcceptFulfillmentRequestMutation, variables: FulfillmentOrderAcceptFulfillmentRequestMutationVariables},
}
declare module '@shopify/admin-api-client' {
  type InputMaybe<T> = AdminTypes.InputMaybe<T>;
  interface AdminQueries extends GeneratedQueryTypes {}
  interface AdminMutations extends GeneratedMutationTypes {}
}
