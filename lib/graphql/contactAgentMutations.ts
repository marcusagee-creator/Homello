import { gql } from "@apollo/client";

export const contactAgentMutations = {
  contactAgent: gql`
    mutation ContactAgent($input: ContactAgentInput!) {
      contactAgent(input: $input) {
        success
        conversationId
        messageSentInApp
        emailSent
        routedAgentId
        routedAgentName
        dealId
        isNewAssignment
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
};
