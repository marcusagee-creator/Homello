import client from "@/lib/ApolloClient";
import { notificationQueries } from "@/lib/graphql/notificationQueries";
import { notificationMutations } from "@/lib/graphql/notificationMutations";
import { Notification, NotificationCount } from "@/lib/graphql/graphql.schema";

export class NotificationService {
  async myNotifications(limit: number = 20, skip: number = 0) {
    const result = await client.query<{ myNotifications: Notification[] }>({
      query: notificationQueries.myNotifications,
      variables: { limit, skip },
      fetchPolicy: "network-only",
    });
    return result.data?.myNotifications ?? [];
  }

  async myUnreadNotificationCount() {
    const result = await client.query<{ myUnreadNotificationCount: NotificationCount }>({
      query: notificationQueries.myUnreadNotificationCount,
      fetchPolicy: "network-only",
    });
    return result.data?.myUnreadNotificationCount.count ?? 0;
  }

  async markNotificationRead(id: string) {
    const result = await client.mutate<{ markNotificationRead: Notification }>({
      mutation: notificationMutations.markNotificationRead,
      variables: { id },
    });
    return result.data?.markNotificationRead ?? null;
  }

  async markAllNotificationsRead() {
    const result = await client.mutate<{ markAllNotificationsRead: boolean }>({
      mutation: notificationMutations.markAllNotificationsRead,
    });
    return result.data?.markAllNotificationsRead ?? false;
  }
}

export const notificationService = new NotificationService();
