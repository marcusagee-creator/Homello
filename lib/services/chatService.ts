import client from "@/lib/ApolloClient";
import { chatQueries } from "@/lib/graphql/chatQueries";
import { ChatMutations } from "@/lib/graphql/chatMutations";
import { onboardingQueries } from "@/lib/graphql/onboardingQueries";
import { InboxEntry, Message, Conversation, User } from "@/lib/graphql/graphql.schema";

export class ChatService {
  async getInbox(limit: number = 50) {
    const result = await client.query<{ getInbox: InboxEntry[] }>({
      query: chatQueries.getInbox,
      variables: { limit },
      fetchPolicy: "network-only",
    });
    return result.data?.getInbox ?? [];
  }

  async getMessages(conversationId: string, limit: number = 50, cursor?: string) {
    const result = await client.query<{ getMessages: Message[] }>({
      query: chatQueries.getMessages,
      variables: { conversationId, limit, cursor },
      fetchPolicy: "network-only",
    });
    return result.data?.getMessages ?? [];
  }

  async getConversation(id: string) {
    const result = await client.query<{ getConversation: Conversation | null }>({
      query: chatQueries.getConversation,
      variables: { id },
      fetchPolicy: "network-only",
    });
    return result.data?.getConversation ?? null;
  }

  async createConversation(participantId: string, propertyId?: string) {
    const result = await client.mutate<{ createConversation: Conversation }>({
      mutation: ChatMutations.createConversation,
      variables: { participantId, propertyId },
    });
    return result.data?.createConversation ?? null;
  }

  async createGroupConversation(name: string, participantIds: string[], propertyId?: string) {
    const result = await client.mutate<{ createGroupConversation: Conversation }>({
      mutation: ChatMutations.createGroupConversation,
      variables: { name, participantIds, propertyId },
    });
    return result.data?.createGroupConversation ?? null;
  }

  async addUsersToGroup(conversationId: string, userIds: string[]) {
    const result = await client.mutate<{ addUsersToGroup: Conversation }>({
      mutation: ChatMutations.addUsersToGroup,
      variables: { conversationId, userIds },
    });
    return result.data?.addUsersToGroup ?? null;
  }

  async leaveGroup(conversationId: string) {
    const result = await client.mutate<{ leaveGroup: boolean }>({
      mutation: ChatMutations.leaveGroup,
      variables: { conversationId },
    });
    return result.data?.leaveGroup ?? false;
  }



  async blockUser(userId: string) {
    const result = await client.mutate<{ blockUser: boolean }>({
      mutation: ChatMutations.blockUser,
      variables: { userId },
    });
    return result.data?.blockUser ?? false;
  }

  async unblockUser(userId: string) {
    const result = await client.mutate<{ unblockUser: boolean }>({
      mutation: ChatMutations.unblockUser,
      variables: { userId },
    });
    return result.data?.unblockUser ?? false;
  }

  async findInboxEntryByParticipant(participantId: string, propertyId?: string, limit: number = 100) {
    const inbox = await this.getInbox(limit);
    return (
      inbox.find((entry) => {
        const hasParticipant = entry.conversation.participants.some((p) => p.userId === participantId);
        if (!hasParticipant) return false;
        
        if (propertyId) {
          return entry.conversation.property === propertyId;
        } else {
          // If no propertyId is provided, we might want to return the one without a property
          // or just any conversation with this participant.
          // Based on the backend logic, conversations without a property have property: null.
          return !entry.conversation.property;
        }
      }) ?? null
    );
  }

  async findInboxEntryByGroupParticipants(participantIds: string[], propertyId?: string, limit: number = 100) {
    const inbox = await this.getInbox(limit);
    return (
      inbox.find((entry) => {
        if (entry.conversation.type !== "group") return false;
        if (propertyId && entry.conversation.property !== propertyId) return false;
        if (!propertyId && entry.conversation.property) return false;

        const currentParticipants = entry.conversation.participants.map((p) => p.userId);
        
        // Check if all provided participantIds are present in the conversation
        // and if the conversation has no other participants (except the current user)
        // We'll need to know the current user ID to do a perfect match, but this is a good heuristic
        const hasAllParticipants = participantIds.every((id) => currentParticipants.includes(id));
        const matchesSize = currentParticipants.length === participantIds.length + 1; // +1 for current user

        return hasAllParticipants && matchesSize;
      }) ?? null
    );
  }

  async getUser(id: string) {
    const result = await client.query<{ user: User }>({
      query: onboardingQueries.userQuery,
      variables: { id },
      fetchPolicy: "cache-first",
    });
    return result.data?.user ?? null;
  }

  async getChatUser(id: string) {
    const result = await client.query<{ user: User }>({
      query: onboardingQueries.chatUserQuery,
      variables: { id },
      fetchPolicy: "cache-first",
    });
    return result.data?.user ?? null;
  }

  async isUserBlocked(userId: string) {
    const result = await client.query<{ isUserBlocked: boolean }>({
      query: chatQueries.isUserBlocked,
      variables: { userId },
      fetchPolicy: "network-only",
    });
    return result.data?.isUserBlocked ?? false;
  }
}

export const chatService = new ChatService();
