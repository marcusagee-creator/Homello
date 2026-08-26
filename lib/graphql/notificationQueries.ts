import { gql } from "@apollo/client";

export const notificationQueries = {
  myNotifications: gql`
    query MyNotifications($limit: Int, $skip: Int) {
      myNotifications(limit: $limit, skip: $skip) {
        id
        recipientId
        senderId
        title
        message
        type
        metadata
        isRead
        createdAt
        updatedAt
      }
    }
  `,
  myUnreadNotificationCount: gql`
    query MyUnreadNotificationCount {
      myUnreadNotificationCount {
        count
      }
    }
  `,
};
