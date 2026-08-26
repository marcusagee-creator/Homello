import { gql } from "@apollo/client";

export class ChatMutations {
  static readonly createConversation = gql`
    mutation CreateConversation($participantId: String!, $propertyId: String) {
      createConversation(participantId: $participantId, propertyId: $propertyId) {
        id
        property
        participants {
          userId
          roles
          firstName
          lastName
          profileImage
        }
      }
    }
  `;

  static readonly createGroupConversation = gql`
    mutation CreateGroupConversation($name: String!, $participantIds: [String!]!, $propertyId: String) {
      createGroupConversation(name: $name, participantIds: $participantIds, propertyId: $propertyId) {
        id
        name
        property
        participants {
          userId
          roles
          firstName
          lastName
          profileImage
        }
      }
    }
  `;

  static readonly addUsersToGroup = gql`
    mutation AddUsersToGroup($conversationId: String!, $userIds: [String!]!) {
      addUsersToGroup(conversationId: $conversationId, userIds: $userIds) {
        id
        participants {
          userId
          roles
          firstName
          lastName
          profileImage
        }
      }
    }
  `;

  static readonly leaveGroup = gql`
    mutation LeaveGroup($conversationId: String!) {
      leaveGroup(conversationId: $conversationId)
    }
  `;



  static readonly deleteMessage = gql`
    mutation DeleteMessage($messageId: String!) {
      deleteMessage(messageId: $messageId) {
        id
        content
        isDeleted
      }
    }
  `;

  static readonly addReaction = gql`
    mutation AddReaction($messageId: String!, $emoji: String!) {
      addReaction(messageId: $messageId, emoji: $emoji) {
        id
        reactions {
          emoji
          userId
        }
      }
    }
  `;

  static readonly removeReaction = gql`
    mutation RemoveReaction($messageId: String!) {
      removeReaction(messageId: $messageId) {
        id
        reactions {
          emoji
          userId
        }
      }
    }
  `;

  static readonly blockUser = gql`
    mutation BlockUser($userId: String!) {
      blockUser(userId: $userId)
    }
  `;

  static readonly unblockUser = gql`
    mutation UnblockUser($userId: String!) {
      unblockUser(userId: $userId)
    }
  `;

  static readonly reportMessage = gql`
    mutation ReportMessage($messageId: String!, $reason: String!) {
      reportMessage(messageId: $messageId, reason: $reason)
    }
  `;
}

export const createConversationMutation = ChatMutations.createConversation;
export const createGroupConversationMutation = ChatMutations.createGroupConversation;
export const addUsersToGroupMutation = ChatMutations.addUsersToGroup;
export const leaveGroupMutation = ChatMutations.leaveGroup;
export const deleteMessageMutation = ChatMutations.deleteMessage;
export const addReactionMutation = ChatMutations.addReaction;
export const removeReactionMutation = ChatMutations.removeReaction;
export const blockUserMutation = ChatMutations.blockUser;
export const unblockUserMutation = ChatMutations.unblockUser;
export const reportMessageMutation = ChatMutations.reportMessage;
