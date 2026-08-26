import { gql } from "@apollo/client";

export class chatQueries {
  static readonly getInbox = gql`
    query GetInbox($limit: Int) {
      getInbox(limit: $limit) {
        conversation {
          id
          name
          type
          property
          participants {
            userId
            roles
            firstName
            lastName
            profileImage
          }
          lastMessage {
            id
            text
            createdAt
            senderId
            type
          }
        }
        participantRole
        unreadCount
      }
    }
  `;

  static readonly getMessages = gql`
    query GetMessages($conversationId: String!, $limit: Int, $cursor: String) {
      getMessages(conversationId: $conversationId, limit: $limit, cursor: $cursor) {
        id
        conversationId
        senderId
        type
        text
        mediaUrl
        mediaKey
        mimeType
        fileName
        fileSize
        duration
        linkPreview {
          url
          title
          description
          image
        }
        replyToId
        reactions {
          userId
          emoji
        }
        status
        isDeleted
        createdAt
        updatedAt
      }
    }
  `;

  static readonly getConversation = gql`
    query GetConversation($id: String!) {
      getConversation(id: $id) {
        id
        name
        type
        property
        participants {
          userId
          roles
          firstName
          lastName
          profileImage
        }
        lastMessage {
          id
          text
          createdAt
          senderId
          type
        }
      }
    }
  `;

  static readonly isUserBlocked = gql`
    query IsUserBlocked($userId: String!) {
      isUserBlocked(userId: $userId)
    }
  `;
}
