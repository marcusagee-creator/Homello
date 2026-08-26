import { gql } from "@apollo/client";

export const DEAL_FIELDS = gql`
  fragment DealFields on AgentDeal {
    id
    clientId
    assignedAgentId
    propertyId
    dealStatus
    contractId
    inquiryType
    tourId
    conversationId
    createdAt
    updatedAt
    overdueCount
    nextDeadline
    closingThisMonth
    attentionItems {
      label
      severity
      milestoneKey
    }
    property {
      id
      title
      price
      photo
      streetAddress
      city
      state
      isMls
    }
    providers {
      id
      dealId
      providerUserId
      role
      addedBy
      addedAt
      provider {
        id
        firstName
        lastName
        email
        phone
        profileImage {
          url
        }
      }
    }
  }
`;

export const clientAgentQueries = {
  myAssignedAgent: gql`
    query MyAssignedAgent {
      myAssignedAgent {
        relationship {
          id
          clientId
          assignedAgentId
          relationshipSource
          relationshipStatus
          assignedAt
        }
        agent {
          id
          firstName
          lastName
          email
          phone
          profileImage {
            url
          }
        }
      }
    }
  `,
  myDeals: gql`
    query MyDeals {
      myDeals {
        ...DealFields
      }
    }
    ${DEAL_FIELDS}
  `,
  agentDeals: gql`
    query AgentDeals {
      agentDeals {
        ...DealFields
      }
    }
    ${DEAL_FIELDS}
  `,
  deal: gql`
    query Deal($id: String!) {
      deal(id: $id) {
        ...DealFields
      }
    }
    ${DEAL_FIELDS}
  `,
  agentClients: gql`
    query AgentClients {
      agentClients {
        id
        clientId
        assignedAgentId
        relationshipSource
        relationshipStatus
        assignedAt
      }
    }
  `,
  myAgentSubscription: gql`
    query MyAgentSubscription {
      myAgentSubscription {
        id
        agentId
        status
        planId
        currentPeriodEnd
        leadCapacity
        activeLeadCount
        isLeadRoutingEligible
      }
    }
  `,
};

export const clientAgentMutations = {
  assignAgent: gql`
    mutation AssignAgent($input: AssignAgentInput!) {
      assignAgent(input: $input) {
        id
        clientId
        assignedAgentId
        relationshipSource
        relationshipStatus
        assignedAt
      }
    }
  `,
  releaseClientRelationship: gql`
    mutation ReleaseClientRelationship($input: ReleaseClientRelationshipInput!) {
      releaseClientRelationship(input: $input) {
        id
        relationshipStatus
      }
    }
  `,
  requestAgentChange: gql`
    mutation RequestAgentChange($input: RequestAgentChangeInput!) {
      requestAgentChange(input: $input) {
        id
        releaseReason
      }
    }
  `,
  createAgentInviteLink: gql`
    mutation CreateAgentInviteLink {
      createAgentInviteLink {
        inviteUrl
        referringAgentId
      }
    }
  `,
  contactListingAgent: gql`
    mutation ContactListingAgent($input: ContactListingAgentInput!) {
      contactListingAgent(input: $input) {
        success
        conversationId
        messageSentInApp
        emailSent
      }
    }
  `,
  createAgentSubscriptionCheckout: gql`
    mutation CreateAgentSubscriptionCheckout {
      createAgentSubscriptionCheckout {
        checkoutUrl
      }
    }
  `,
  createAgentSubscriptionPortal: gql`
    mutation CreateAgentSubscriptionPortal {
      createAgentSubscriptionPortal {
        portalUrl
      }
    }
  `,
  addProviderToDeal: gql`
    mutation AddProviderToDeal($input: AddProviderToDealInput!) {
      addProviderToDeal(input: $input) {
        id
        dealId
        providerUserId
        role
        addedBy
        addedAt
        provider {
          id
          firstName
          lastName
          profileImage {
            url
          }
        }
      }
    }
  `,
  removeProviderFromDeal: gql`
    mutation RemoveProviderFromDeal($input: RemoveProviderFromDealInput!) {
      removeProviderFromDeal(input: $input)
    }
  `,
};
