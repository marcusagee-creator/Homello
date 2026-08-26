import { gql } from "@apollo/client";

export const notificationMutations = {
  markNotificationRead: gql`
    mutation MarkNotificationRead($id: String!) {
      markNotificationRead(id: $id) {
        id
        isRead
      }
    }
  `,
  markAllNotificationsRead: gql`
    mutation MarkAllNotificationsRead {
      markAllNotificationsRead
    }
  `,
  registerDeviceToken: gql`
    mutation RegisterDeviceToken($deviceTokenArn: String!, $platform: String) {
      registerDeviceToken(deviceTokenArn: $deviceTokenArn, platform: $platform) {
        id
      }
    }
  `,
};
