import client from "@/lib/ApolloClient";
import { contactAgentMutations } from "@/lib/graphql/contactAgentMutations";

export interface ContactAgentInput {
  propertyId: string;
  isMls?: boolean;
  name: string;
  email: string;
  phone: string;
  message: string;
  selectedAgentId?: string;
}

export interface ContactAgentResult {
  success: boolean;
  conversationId?: string | null;
  messageSentInApp: boolean;
  emailSent: boolean;
  routedAgentId?: string;
  routedAgentName?: string;
  dealId?: string;
  isNewAssignment?: boolean;
}

export class ContactAgentService {
  async contactAgent(input: ContactAgentInput) {
    const result = await client.mutate<{ contactAgent: ContactAgentResult }>({
      mutation: contactAgentMutations.contactAgent,
      variables: { input },
    });
    return result.data?.contactAgent ?? null;
  }

  async contactListingAgent(input: ContactAgentInput) {
    const result = await client.mutate<{ contactListingAgent: ContactAgentResult }>({
      mutation: contactAgentMutations.contactListingAgent,
      variables: { input },
    });
    return result.data?.contactListingAgent ?? null;
  }
}

export const contactAgentService = new ContactAgentService();
