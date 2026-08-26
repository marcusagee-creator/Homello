"use client";

import { createContext, ReactNode, useEffect, useRef, useState } from "react";
import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { Platform } from "react-native";
import { router } from "expo-router";
import client from "@/lib/ApolloClient";
import { notificationMutations } from "@/lib/graphql/notificationMutations";
import { useAuthStore } from "@/store/useAuthStore";
import { useNotificationStore } from "@/store/useNotificationStore";

interface NotificationContextProps {
  expoPushToken: string | null;
  notification: Notifications.Notification | null;
  notificationResponse: Notifications.NotificationResponse | null;
}

const initialState: NotificationContextProps = {
  expoPushToken: null,
  notification: null,
  notificationResponse: null,
};

const NotificationContext =
  createContext<NotificationContextProps>(initialState);

type NotificationProviderProps = {
  children: ReactNode;
};

function NotificationProvider({ children }: NotificationProviderProps) {
  const { expoPushToken, setExpoPushToken } = useNotificationStore();
  const [notification, setNotification] =
    useState<Notifications.Notification | null>(null);
  const [notificationResponse, setNotificationResponse] =
    useState<Notifications.NotificationResponse | null>(null);
  const notificationListener = useRef<Notifications.EventSubscription | null>(
    null,
  );
  const responseListener = useRef<Notifications.EventSubscription | null>(null);

  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const { logout } = useAuthStore();

  const registerTokenWithBackend = async (token: string) => {
    try {
      await client.mutate({
        mutation: notificationMutations.registerDeviceToken,
        variables: { deviceTokenArn: token, platform: Platform.OS },
      });
      console.log("Push token successfully registered with backend.");
    } catch (error: any) {
      const errorMessage = error?.message || "";
      if (errorMessage.toLowerCase().includes("invalid or expired token")) {
        logout({ redirect: true });
      }
      console.log("Error registering push token with backend:", error);
    }
  };

  useEffect(() => {
    registerForPushNotificationsAsync().then((token) => {
      if (token) {
        setExpoPushToken(token);
        console.log("Device push token:", token);
        if (isAuthenticated && user?.id) {
          registerTokenWithBackend(token);
        }
      }
    });

    // Handle token registration when user logs in
    if (expoPushToken && isAuthenticated && user?.id) {
      registerTokenWithBackend(expoPushToken);
    }

    // Fired whenever a notification is received while the app is foregrounded
    notificationListener.current =
      Notifications.addNotificationReceivedListener((notification) => {
        setNotification(notification);
        console.log("Notification received:", notification);
      });

    // Fired whenever a user taps on or interacts with a notification
    responseListener.current =
      Notifications.addNotificationResponseReceivedListener((response) => {
        setNotificationResponse(response);
        console.log("Notification response received:", response);

        const { data } = response.notification.request.content;
        handleNotificationNavigation(data);
      });

    return () => {
      notificationListener.current?.remove();
      responseListener.current?.remove();
      notificationListener.current = null;
      responseListener.current = null;
    };
  }, [isAuthenticated, user?.id]);

  const handleNotificationNavigation = (data: any) => {
    if (!data) return;

    // In some cases, metadata might be a JSON string
    const metadata =
      typeof data.metadata === "string" ? JSON.parse(data.metadata) : data;
    const { type, tourId, propertyId, inspectionId, contractId } = metadata;

    switch (type) {
      case "Tour":
        if (tourId) {
          router.push(`/tour`);
        }
        break;
      case "ContractMilestone":
        if (contractId) {
          router.push({
            pathname: "/contracts/[contractId]",
            params: { contractId },
          });
        }
        break;
      case "Inspection":
        if (inspectionId) {
          router.push(`/inspection/report`);
        }
        break;
      case "System":
        if (propertyId) {
          //  TODO
        }
        break;
      default:
        router.push("/(tabs)/notifications");
        break;
    }
  };

  return (
    <NotificationContext.Provider
      value={{
        expoPushToken,
        notification,
        notificationResponse,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

async function registerForPushNotificationsAsync() {
  let token: string | null = null;

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#FF231F7C",
    });
  }

  // Use physical device check
  if (!Device.isDevice) {
    console.log("Must use physical device for Push Notifications");
    return null;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    console.log("Failed to get push token for push notifications!");
    return null;
  }

  try {
    // Get the native device token (FCM/APNs) as required by the backend SNS integration
    token = (await Notifications.getDevicePushTokenAsync()).data;
  } catch (e) {
    console.log("Error getting device push token:", e);
  }

  return token;
}

// Set the notification handler for foreground notifications
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export { NotificationProvider, NotificationContext };
