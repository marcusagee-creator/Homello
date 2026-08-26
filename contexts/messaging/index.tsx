"use client";

import {
  createContext,
  ReactNode,
  useEffect,
  useCallback,
  useMemo,
  useContext,
  useState,
} from "react";
import { AppState, AppStateStatus } from "react-native";
import { Socket } from "socket.io-client";
import { useQueryClient } from "@tanstack/react-query";

// Project imports

// Types
import { useSocket } from "@/hooks/useSocket";
import { Event, useSocketEvents } from "@/hooks/useEventsSocket";

import { useAuthStore } from "@/store/useAuthStore";

interface MessagingContextProps {
  socket: Socket | null;
  isConnected: boolean;
  isOtherTyping: { [conversationId: string]: boolean };
  joinConversation: (conversationId: string) => void;
  leaveConversation: (conversationId: string) => void;
  sendMessage: (payload: {
    conversationId: string;
    type: string;
    text?: string;
    tempId?: string;
    mediaUrl?: string;
    mediaKey?: string;
    duration?: number;
  }) => void;
  typing: (conversationId: string, isTyping: boolean) => void;
  markSeen: (conversationId: string, messageId: string) => void;
  markConversationSeen: (conversationId: string) => void;
  markDelivered: (conversationId: string, messageIds: string[]) => void;
  setPresence: (status: "online" | "away" | "offline") => void;
  userPresence: { [userId: string]: "online" | "away" | "offline" };
}

// Initial state
const initialState: MessagingContextProps = {
  socket: null,
  isConnected: false,
  isOtherTyping: {},
  joinConversation: () => {},
  leaveConversation: () => {},
  sendMessage: () => {},
  typing: () => {},
  markSeen: () => {},
  markConversationSeen: () => {},
  markDelivered: () => {},
  setPresence: () => {},
  userPresence: {},
};

// ==============================|| MESSAGE CONTEXT & PROVIDER ||============================== //

export const useMessaging = (): MessagingContextProps => {
  const context = useContext(MessagingContext);
  if (context === undefined) {
    throw new Error("useMessaging must be used within an MessagingProvider");
  }
  return context;
};

const MessagingContext = createContext<MessagingContextProps>(initialState);

type MessageingProviderProps = {
  children: ReactNode;
};

function MessageingProvider({ children }: MessageingProviderProps) {
  const { isConnected, socket, connect } = useSocket();
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const queryClient = useQueryClient();
  const [isOtherTyping, setIsOtherTyping] = useState<{
    [conversationId: string]: boolean;
  }>({});
  const [userPresence, setUserPresence] = useState<{
    [userId: string]: "online" | "away" | "offline";
  }>({});


  useEffect(() => {
    if (isAuthenticated && user?.id) {
      connect();
    }
  }, [isAuthenticated, user?.id, connect]);

  useEffect(() => {
    if (isConnected && socket) {
      const interval = setInterval(() => {
        socket.emit("ping");
      }, 15000);
      return () => clearInterval(interval);
    }
  }, [isConnected, socket]);

  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (nextAppState === "active") {
        setPresence("online");
      } else {
        setPresence("offline");
      }
    };

    const subscription = AppState.addEventListener(
      "change",
      handleAppStateChange,
    );

    return () => {
      subscription.remove();
    };
  }, []);

  const joinConversation = useCallback(
    (conversationId: string) => {
      socket?.emit("joinConversation", { conversationId }, (ack: any) => {});
    },
    [socket],
  );

  const leaveConversation = useCallback(
    (conversationId: string) => {
      socket?.emit("leaveConversation", { conversationId }, (ack: any) => {});
    },
    [socket],
  );

  const sendMessage = useCallback(
    (payload: {
      conversationId: string;
      type: string;
      text?: string;
      tempId?: string;
      mediaUrl?: string;
      mediaKey?: string;
      duration?: number;
    }) => {
      socket?.emit("sendMessage", payload, (ack: any) => {});
    },
    [socket],
  );

  const typing = useCallback(
    (conversationId: string, isTyping: boolean) => {
      socket?.emit("typing", { conversationId, isTyping }, (ack: any) => {});
    },
    [socket],
  );

  const markSeen = useCallback(
    (conversationId: string, messageId: string) => {
      socket?.emit("markSeen", { conversationId, messageId }, (ack: any) => {});
    },
    [socket],
  );

  const markConversationSeen = useCallback(
    (conversationId: string) => {
      socket?.emit("markConversationSeen", { conversationId }, (ack: any) => {});
    },
    [socket],
  );

  const markDelivered = useCallback(
    (conversationId: string, messageIds: string[]) => {
      socket?.emit(
        "markDelivered",
        { conversationId, messageIds },
        (ack: any) => {},
      );
    },
    [socket],
  );

  const setPresence = useCallback(
    (status: "online" | "away" | "offline") => {
      socket?.emit("setPresence", { status }, (ack: any) => {});
    },
    [socket],
  );

  const mainEvents: Event[] = useMemo(
    () => [
      {
        event: "connect",
        callback: () => {},
      },
      {
        event: "disconnect",
        callback: (reason: any) => {},
      },
      {
        event: "connect_error",
        callback: (error: any) => {},
      },
      {
        event: "messageError",
        callback: (data) => {},
      },
      {
        event: "newMessage",
        callback: (data: any) => {
          // Invalidate messages for this conversation
          queryClient.invalidateQueries({
            queryKey: ["messages", data.conversationId],
          });
          // Invalidate conversation meta
          queryClient.invalidateQueries({
            queryKey: ["conversation", data.conversationId],
          });
          // Also invalidate inbox to show the latest message and update unread count
          queryClient.invalidateQueries({ queryKey: ["inbox"] });
        },
      },
      {
        event: "messageSent",
        callback: (data: any) => {
          // Invalidate to ensure sync
          if (data?.conversationId) {
            queryClient.invalidateQueries({
              queryKey: ["messages", data.conversationId],
            });
          }
        },
      },
      {
        event: "messagesStatusUpdate",
        callback: (data: any) => {
          // status update (seen/delivered)
          if (data?.conversationId) {
            queryClient.invalidateQueries({
              queryKey: ["messages", data.conversationId],
            });
          } else {
            // Fallback: invalidate all message queries if conversationId is missing
            queryClient.invalidateQueries({ queryKey: ["messages"] });
          }
          queryClient.invalidateQueries({ queryKey: ["inbox"] });
        },
      },
      {
        event: "typingUpdate",
        callback: (data: any) => {
          setIsOtherTyping((prev) => ({
            ...prev,
            [data.conversationId]: data.isTyping,
          }));
        },
      },
      {
        event: "presenceUpdate",
        callback: (data: {
          userId: string;
          status: "online" | "away" | "offline";
        }) => {
          setUserPresence((prev) => ({
            ...prev,
            [data.userId]: data.status,
          }));
        },
      },
      {
        event: "reactionUpdate",
        callback: (data: any) => {
          queryClient.invalidateQueries({ queryKey: ["messages"] });
        },
      },
      {
        event: "inboxUpdate",
        callback: (data: any) => {
          queryClient.invalidateQueries({ queryKey: ["inbox"] });
          if (data.conversationId) {
            queryClient.invalidateQueries({
              queryKey: ["conversation", data.conversationId],
            });
          }
        },
      },
    ],
    [queryClient],
  );

  useSocketEvents(socket || null, mainEvents, isConnected);

  return (
    <MessagingContext.Provider
      value={{
        socket: socket || null,
        isConnected,
        isOtherTyping,
        joinConversation,
        leaveConversation,
        sendMessage,
        typing,
        markSeen,
        markConversationSeen,
        markDelivered,
        setPresence,
        userPresence,
      }}
    >
      {children}
    </MessagingContext.Provider>
  );
}

export { MessageingProvider, MessagingContext };
