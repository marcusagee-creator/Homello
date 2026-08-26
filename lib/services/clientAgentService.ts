import client from "@/lib/ApolloClient";
import {
  clientAgentQueries,
  clientAgentMutations,
} from "@/lib/graphql/clientAgentQueries";

export interface AssignedAgentInfo {
  relationship: {
    id: string;
    clientId: string;
    assignedAgentId: string;
    relationshipSource: string;
    relationshipStatus: string;
    assignedAt: string;
  };
  agent: {
    id: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    profileImage?: { url?: string };
  };
}

export interface DealPropertySummary {
  id: string;
  title?: string | null;
  price?: number | null;
  photo?: string | null;
  streetAddress?: string | null;
  city?: string | null;
  state?: string | null;
  isMls?: boolean | null;
}

export interface DealAttentionItem {
  label: string;
  severity: string;
  milestoneKey?: string | null;
}

export interface DealProviderInfo {
  id: string;
  dealId: string;
  providerUserId: string;
  role: string;
  addedBy: string;
  addedAt?: string;
  provider?: {
    id?: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    profileImage?: { url?: string };
  } | null;
}

export interface DealRecord {
  id: string;
  clientId: string;
  assignedAgentId: string;
  propertyId: string;
  dealStatus: string;
  contractId?: string;
  inquiryType?: string;
  tourId?: string;
  conversationId?: string;
  createdAt?: string;
  updatedAt?: string;
  property?: DealPropertySummary | null;
  overdueCount?: number;
  nextDeadline?: string | null;
  closingThisMonth?: boolean;
  attentionItems?: DealAttentionItem[];
  providers?: DealProviderInfo[];
}

export class ClientAgentService {
  async getMyAssignedAgent(): Promise<AssignedAgentInfo | null> {
    const result = await client.query<{ myAssignedAgent: AssignedAgentInfo | null }>({
      query: clientAgentQueries.myAssignedAgent,
      fetchPolicy: "network-only",
    });
    return result.data?.myAssignedAgent ?? null;
  }

  async getMyDeals(): Promise<DealRecord[]> {
    const result = await client.query<{ myDeals: DealRecord[] }>({
      query: clientAgentQueries.myDeals,
      fetchPolicy: "network-only",
    });
    return result.data?.myDeals ?? [];
  }

  async getAgentDeals(): Promise<DealRecord[]> {
    const result = await client.query<{ agentDeals: DealRecord[] }>({
      query: clientAgentQueries.agentDeals,
      fetchPolicy: "network-only",
    });
    return result.data?.agentDeals ?? [];
  }

  async getDeal(id: string): Promise<DealRecord | null> {
    const result = await client.query<{ deal: DealRecord | null }>({
      query: clientAgentQueries.deal,
      variables: { id },
      fetchPolicy: "network-only",
    });
    return result.data?.deal ?? null;
  }

  async getAgentClients() {
    const result = await client.query<{ agentClients: any[] }>({
      query: clientAgentQueries.agentClients,
      fetchPolicy: "network-only",
    });
    return result.data?.agentClients ?? [];
  }

  async assignAgent(agentId: string) {
    const result = await client.mutate({
      mutation: clientAgentMutations.assignAgent,
      variables: { input: { agentId } },
    });
    return result.data?.assignAgent;
  }

  async createInviteLink() {
    const result = await client.mutate<{
      createAgentInviteLink: { inviteUrl: string; referringAgentId: string };
    }>({
      mutation: clientAgentMutations.createAgentInviteLink,
    });
    return result.data?.createAgentInviteLink;
  }

  async requestAgentChange(reason: string) {
    const result = await client.mutate({
      mutation: clientAgentMutations.requestAgentChange,
      variables: { input: { reason } },
    });
    return result.data?.requestAgentChange;
  }

  async addProviderToDeal(input: {
    dealId: string;
    providerUserId: string;
    role: string;
  }) {
    const result = await client.mutate<{ addProviderToDeal: DealProviderInfo }>({
      mutation: clientAgentMutations.addProviderToDeal,
      variables: { input },
    });
    return result.data?.addProviderToDeal ?? null;
  }

  async removeProviderFromDeal(input: {
    dealId: string;
    providerUserId: string;
  }) {
    const result = await client.mutate<{ removeProviderFromDeal: boolean }>({
      mutation: clientAgentMutations.removeProviderFromDeal,
      variables: { input },
    });
    return result.data?.removeProviderFromDeal ?? false;
  }
}

export const clientAgentService = new ClientAgentService();
