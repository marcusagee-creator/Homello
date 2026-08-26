import React, { useState, useRef, useMemo, useEffect, useCallback } from "react";
import { View, ActivityIndicator, Pressable } from "react-native";
import CustomText from "@/components/text/CustomText";
import { FlashList } from "@shopify/flash-list";
import useInsets from "@/hooks/useInsets";
import ChatRoomHeader from "./components/ChatRoomHeader";
import MessageBubble from "./components/MessageBubble";
import MessageInput from "./components/MessageInput";
import { DateSeparator, UnreadSeparator } from "./components/ChatSeparators";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { useGradualAnimation } from "@/hooks/useGradualAnimation";
import { useLocalSearchParams, router } from "expo-router";
import {
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { chatService } from "@/lib/services/chatService";
import { useMessaging } from "@/contexts/messaging";
import { Message as GqlMessage } from "@/lib/graphql/graphql.schema";
import { useAuthStore } from "@/store/useAuthStore";
import moment from "moment";
import Toast from "react-native-toast-message";

import { propertyQueries } from "@/lib/graphql/propertyQueries";
import client from "@/lib/ApolloClient";
import GuestAuthRequired from "@/components/custom/GuestAuthRequired";

export default function ChatRoomScreen() {
  const { bottom } = useInsets();
  const [message, setMessage] = useState("");
  const flatListRef = useRef<any>(null);
  const {
    id: conversationIdFromParams,
    participantId,
    propertyId,
  } = useLocalSearchParams<{
    id: string;
    participantId?: string;
    propertyId?: string;
  }>();
  const [activeConversationId, setActiveConversationId] = useState<
    string | null
  >(
    conversationIdFromParams && conversationIdFromParams !== "new"
      ? conversationIdFromParams
      : null,
  );
  const { height } = useGradualAnimation();
  const {
    sendMessage,
    joinConversation,
    leaveConversation,
    socket,
    markSeen,
    markConversationSeen,
    markDelivered,
    typing,
    isOtherTyping: typingStatus,
    userPresence,
  } = useMessaging();

  const isOtherTyping = activeConversationId
    ? typingStatus[activeConversationId]
    : false;
  const currentUserId = useAuthStore((s) => s.user?.id);
  const currentUserAvatar = useAuthStore((s) => s.user?.profileImage?.url);
  const currentUserRole = useAuthStore((s) => s.user?.roles?.[0]);
  const queryClient = useQueryClient();

  // Track if we've already marked messages as delivered/seen for this session
  const markedDeliveredRef = useRef<Set<string>>(new Set());

  const { data: conversationMeta } = useQuery({
    queryKey: ["conversation", activeConversationId],
    queryFn: () => chatService.getConversation(activeConversationId as string),
    enabled: !!activeConversationId,
  });

  const { data: inboxEntryForParticipant } = useQuery({
    queryKey: ["inboxEntryFor", participantId, propertyId],
    queryFn: () =>
      chatService.findInboxEntryByParticipant(
        participantId as string,
        propertyId,
        100,
      ),
    enabled: !!participantId && !activeConversationId,
  });

  const { data: participantDetails } = useQuery({
    queryKey: ["user", participantId],
    queryFn: () => chatService.getChatUser(participantId as string),
    enabled: !!participantId && !inboxEntryForParticipant,
  });

  const { data: propertyData } = useQuery({
    queryKey: ["property", conversationMeta?.property || propertyId],
    queryFn: async () => {
      const id = conversationMeta?.property || propertyId;
      if (!id) return null;
      const res = await client.query<{ property: any }>({
        query: propertyQueries.chatPropertyQuery,
        variables: { id, isMls: false },
        fetchPolicy: "cache-first",
      });
      return res.data?.property;
    },
    enabled: !!(conversationMeta?.property || propertyId),
  });

  // If we found an existing conversation for the participant, set it as active
  useEffect(() => {
    if (inboxEntryForParticipant?.conversation?.id && !activeConversationId) {
      setActiveConversationId(inboxEntryForParticipant.conversation.id);
    }
  }, [inboxEntryForParticipant, activeConversationId]);

  // Handle typing indicator emission
  useEffect(() => {
    if (!activeConversationId || !socket) return;

    if (message.length > 0) {
      typing(activeConversationId, true);
    } else {
      typing(activeConversationId, false);
    }

    const timeout = setTimeout(() => {
      typing(activeConversationId, false);
    }, 3000);

    return () => clearTimeout(timeout);
  }, [message, activeConversationId, socket, typing]);

  // Join conversation on mount or when ID changes
  useEffect(() => {
    if (activeConversationId) {
      joinConversation(activeConversationId);
      markConversationSeen(activeConversationId);

      // Optimistically clear unread count for this conversation in the inbox cache
      queryClient.setQueriesData({ queryKey: ["inbox"] }, (oldData: any) => {
        if (!oldData) return oldData;
        return oldData.map((item: any) =>
          item.id === activeConversationId ? { ...item, unread: 0 } : item,
        );
      });

      return () => leaveConversation(activeConversationId);
    }
  }, [
    activeConversationId,
    joinConversation,
    leaveConversation,
    markConversationSeen,
    queryClient,
  ]);

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
    useInfiniteQuery({
      queryKey: ["messages", activeConversationId],
      queryFn: ({ pageParam }) =>
        chatService.getMessages(
          activeConversationId as string,
          50,
          pageParam as string | undefined,
        ),
      initialPageParam: undefined as string | undefined,
      getNextPageParam: (lastPage) => {
        if (lastPage.length === 0) return undefined;
        // Filter out temporary IDs
        const oldestValidMessage = [...lastPage]
          .reverse()
          .find((m) => !m.id.startsWith("temp-"));
        return oldestValidMessage?.id;
      },
      enabled: !!activeConversationId,
    });

  const messages = useMemo(() => {
    let allMessages: GqlMessage[] = data
      ? (data.pages.flat() as GqlMessage[])
      : [];

    const formattedMessages: any[] = [];
    let lastDate = "";

    const otherParticipant =
      conversationMeta?.participants?.find((p) => p.userId !== currentUserId) ||
      inboxEntryForParticipant?.conversation?.participants?.find(
        (p) => p.userId === participantId,
      ) ||
      participantDetails;

    [...allMessages].reverse().forEach((msg: GqlMessage, index: number) => {
      const msgDate = moment(msg.createdAt).format("YYYY-MM-DD");
      if (msgDate !== lastDate) {
        formattedMessages.push({
          type: "date",
          text: moment(msg.createdAt).isSame(moment(), "day")
            ? "Today"
            : moment(msg.createdAt).isSame(moment().subtract(1, "day"), "day")
              ? "Yesterday"
              : moment(msg.createdAt).format("MMMM D, YYYY"),
        });
        lastDate = msgDate;
      }

      const isMe = msg.senderId === currentUserId || msg.senderId === "__me";

      const senderParticipant = isMe
        ? { profileImage: { url: currentUserAvatar }, roles: [currentUserRole] }
        : conversationMeta?.participants?.find(
          (p) => p.userId === msg.senderId,
        ) ||
        inboxEntryForParticipant?.conversation?.participants?.find(
          (p) => p.userId === msg.senderId,
        ) ||
        (msg.senderId === participantId ? participantDetails : null);

      const senderRole = senderParticipant?.roles?.[0];

      // Logic for grouping messages:
      // Don't show avatar if the NEXT message (above in the list, but later in time)
      // is from the same person and within 2 minutes.
      const nextMsg = [...allMessages].reverse()[index + 1];
      const isLastInGroup =
        !nextMsg ||
        nextMsg.senderId !== msg.senderId ||
        moment(nextMsg.createdAt).diff(moment(msg.createdAt), "minutes") > 2;

      // We want to show the avatar on the LAST message that is "seen" by the other person
      // In our reversed list `[...allMessages].reverse()`, the messages are in chronological order.
      // So the last seen message is the one where msg.status === 'seen' AND (next message is NOT seen OR doesn't exist)
      const isLatestReadMessage =
        isMe &&
        msg.status === "seen" &&
        (!nextMsg || nextMsg.status !== "seen");

      formattedMessages.push({
        id: msg.id,
        text: msg.text,
        time: moment(msg.createdAt).format("hh:mm A"),
        sender: isMe ? "me" : "other",
        avatar: isMe ? currentUserAvatar : senderParticipant?.profileImage?.url,
        status: msg.status === "seen" ? "read" : msg.status,
        images:
          msg.mediaUrl && msg.type === "image" ? [msg.mediaUrl] : undefined,
        mediaUrl: msg.mediaUrl,
        type: msg.type,
        duration: msg.duration,
        showAvatar: isLastInGroup,
        readerAvatar: isLatestReadMessage
          ? otherParticipant?.profileImage?.url
          : undefined,
        role: senderRole,
        isGroup: isGroup,
      });
    });

    return formattedMessages;
  }, [
    data,
    currentUserId,
    currentUserAvatar,
    currentUserRole,
    conversationMeta,
    inboxEntryForParticipant,
    participantDetails,
    participantId,
  ]);

  // Automatically mark unread messages as delivered and seen
  useEffect(() => {
    if (!activeConversationId || !data) return;

    const unreadMessages = data.pages
      .flat()
      .filter(
        (m: any) =>
          m.senderId !== currentUserId &&
          m.status !== "seen" &&
          !markedDeliveredRef.current.has(m.id),
      );

    if (unreadMessages.length > 0) {
      const messageIds = unreadMessages.map((m: any) => m.id);
      markDelivered(activeConversationId, messageIds);
      messageIds.forEach((id) => {
        markSeen(activeConversationId, id);
        markedDeliveredRef.current.add(id);
      });

      // Optimistically clear unread count for this conversation in the inbox cache
      queryClient.setQueriesData({ queryKey: ["inbox"] }, (oldData: any) => {
        if (!oldData) return oldData;
        return oldData.map((item: any) =>
          item.id === activeConversationId ? { ...item, unread: 0 } : item,
        );
      });
    }
  }, [data, activeConversationId, currentUserId, markDelivered, markSeen]);

  // Handle new messages and acknowledgments from socket
  useEffect(() => {
    if (!socket || !activeConversationId) return;

    const handleNewMessage = (newMessage: GqlMessage & { tempId?: string }) => {
      if (newMessage.conversationId === activeConversationId) {
        queryClient.setQueryData(
          ["messages", activeConversationId],
          (oldData: any) => {
            if (!oldData) return oldData;

            const allMessages = oldData.pages.flat();

            // 1. Check if ID already exists
            if (allMessages.some((m: any) => m.id === newMessage.id)) {
              return oldData;
            }

            // 2. If it's from me, check for tempId match
            if (newMessage.senderId === currentUserId && newMessage.tempId) {
              const hasTemp = allMessages.some(
                (m: any) => m.id === newMessage.tempId,
              );
              if (hasTemp) {
                // Replace the temp message with the real one
                const newPages = oldData.pages.map((page: any[]) =>
                  page.map((m) =>
                    m.id === newMessage.tempId ? newMessage : m,
                  ),
                );
                return { ...oldData, pages: newPages };
              }
            }

            // 3. Otherwise, just add it to the top
            const newPages = [...oldData.pages];
            newPages[0] = [newMessage, ...newPages[0]];

            return {
              ...oldData,
              pages: newPages,
            };
          },
        );

        // Mark as seen immediately if we are in the room
        if (newMessage.senderId !== currentUserId) {
          markSeen(activeConversationId, newMessage.id);

          // Optimistically clear unread count for this conversation in the inbox cache
          queryClient.setQueriesData(
            { queryKey: ["inbox"] },
            (oldData: any) => {
              if (!oldData) return oldData;
              return oldData.map((item: any) =>
                item.id === activeConversationId
                  ? { ...item, unread: 0 }
                  : item,
              );
            },
          );
        }
      }
    };

    const handleMessageSent = (payload: {
      tempId: string;
      messageId: string;
      status: string;
    }) => {
      // Update optimistic message with real ID and status
      queryClient.setQueryData(
        ["messages", activeConversationId],
        (oldData: any) => {
          if (!oldData) return oldData;
          const newPages = oldData.pages.map((page: any[]) =>
            page.map((m) =>
              m.id === payload.tempId
                ? { ...m, id: payload.messageId, status: payload.status }
                : m,
            ),
          );
          return { ...oldData, pages: newPages };
        },
      );
    };

    const handleStatusUpdate = (payload: {
      messageIds?: string[];
      messageId?: string;
      status: string;
    }) => {
      const idsToUpdate = payload.messageIds || (payload.messageId ? [payload.messageId] : []);

      if (idsToUpdate.length === 0) return;

      queryClient.setQueryData(
        ["messages", activeConversationId],
        (oldData: any) => {
          if (!oldData) return oldData;
          const newPages = oldData.pages.map((page: any[]) =>
            page.map((m) =>
              idsToUpdate.includes(m.id)
                ? { ...m, status: payload.status }
                : m,
            ),
          );
          return { ...oldData, pages: newPages };
        },
      );

      // If messages are marked as seen, also update the unread count in the inbox cache
      if (payload.status === "seen") {
        queryClient.setQueriesData({ queryKey: ["inbox"] }, (oldData: any) => {
          if (!oldData) return oldData;
          return oldData.map((item: any) =>
            item.id === activeConversationId ? { ...item, unread: 0 } : item,
          );
        });
        // Invalidate to be sure
        queryClient.invalidateQueries({ queryKey: ["inbox"] });
      }
    };

    const handleMessageError = (payload: { tempId: string; error: string }) => {
      console.log("Message error:", payload.error);
      queryClient.setQueryData(
        ["messages", activeConversationId],
        (oldData: any) => {
          if (!oldData) return oldData;
          const newPages = oldData.pages.map((page: any[]) =>
            page.map((m) =>
              m.id === payload.tempId ? { ...m, status: "error" } : m,
            ),
          );
          return { ...oldData, pages: newPages };
        },
      );
    };

    socket.on("newMessage", handleNewMessage);
    socket.on("messageSent", handleMessageSent);
    socket.on("messagesStatusUpdate", handleStatusUpdate);
    socket.on("messageError", handleMessageError);

    return () => {
      socket.off("newMessage", handleNewMessage);
      socket.off("messageSent", handleMessageSent);
      socket.off("messagesStatusUpdate", handleStatusUpdate);
      socket.off("messageError", handleMessageError);
    };
  }, [socket, activeConversationId, queryClient, currentUserId, markSeen]);

  const handleSend = async (attachments?: any[]) => {
    if (message.trim() || (attachments && attachments.length > 0)) {
      let currentId = activeConversationId;

      // Create conversation if it doesn't exist
      if (!currentId && participantId) {
        try {
          console.log("data:", { participantId, propertyId });

          if (!propertyId) {
            Toast.show({
              type: "error",
              text1: "Select a property",
              text2: "Please choose a property to continue.",
            });
            return;
          }
          const conv = await chatService.createConversation(
            participantId,
            propertyId,
          );
          if (conv) {
            currentId = conv.id;
            // Join room immediately so we don't miss our own message
            joinConversation(conv.id);
            setActiveConversationId(conv.id);

            // Invalidate conversation list so the new chat shows up in inbox
            queryClient.invalidateQueries({ queryKey: ["inbox"] });
          }
        } catch (error) {
          console.log("Failed to create conversation:", error);
          return;
        }
      }

      if (!currentId) return;

      const tempId = `temp-${Date.now()}`;
      const text = message.trim();
      setMessage(""); // Clear input early for better UX

      // Optimistically add message to cache
      const tempMessage: any = {
        id: tempId,
        conversationId: currentId,
        senderId: currentUserId || "__me",
        text: text,
        type:
          attachments && attachments.length > 0 ? attachments[0].type : "text",
        status: "sending",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        mediaUrl:
          attachments && attachments.length > 0
            ? attachments[0].uri
            : undefined,
        duration:
          attachments && attachments.length > 0
            ? attachments[0].duration
            : undefined,
      };

      queryClient.setQueryData(["messages", currentId], (oldData: any) => {
        if (!oldData) return { pages: [[tempMessage]], pageParams: [null] };
        const newPages = [...oldData.pages];
        newPages[0] = [tempMessage, ...newPages[0]];
        return { ...oldData, pages: newPages };
      });

      sendMessage({
        conversationId: currentId,
        type:
          attachments && attachments.length > 0 ? attachments[0].type : "text",
        text: text,
        tempId,
        mediaUrl:
          attachments && attachments.length > 0
            ? attachments[0].uri
            : undefined,
        duration:
          attachments && attachments.length > 0
            ? attachments[0].duration
            : undefined,
      });

      // Scroll to bottom
      flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
    }
  };

  const renderItem = ({ item }: { item: any }) => {
    if (item.type === "date") {
      return <DateSeparator date={item.text} />;
    }

    if (item.type === "unread") {
      return <UnreadSeparator />;
    }

    return (
      <MessageBubble
        item={item}
        currentAvatar={currentUserAvatar || undefined}
        onReply={() => console.log("Reply to:", item.id)}
        onEmoji={() => console.log("Emoji for:", item.id)}
      />
    );
  };

  const keyboardPadding = useAnimatedStyle(() => {
    return {
      height: height.value,
    };
  }, []);

  const containerStyle = useAnimatedStyle(() => {
    return {
      paddingBottom: height.value > 10 ? 0 : bottom,
    };
  }, [bottom]);

  const isGroup = useMemo(() => {
    return (
      conversationMeta?.type === "group" ||
      inboxEntryForParticipant?.conversation?.type === "group"
    );
  }, [conversationMeta, inboxEntryForParticipant]);

  const headerName = useMemo(() => {
    if (isGroup && propertyData) {
      return propertyData.title;
    }

    const other =
      conversationMeta?.participants?.find((p) => p.userId !== currentUserId) ||
      inboxEntryForParticipant?.conversation?.participants?.find(
        (p) => p.userId === participantId,
      ) ||
      participantDetails;

    if (other) {
      return [other.firstName, other.lastName].filter(Boolean).join(" ");
    }
    return "Chat";
  }, [
    isGroup,
    propertyData,
    conversationMeta,
    inboxEntryForParticipant,
    participantDetails,
    currentUserId,
    participantId,
  ]);

  const headerAvatar = useMemo(() => {
    if (isGroup && propertyData) {
      return propertyData.photos?.[0] || undefined;
    }

    const other =
      conversationMeta?.participants?.find((p) => p.userId !== currentUserId) ||
      inboxEntryForParticipant?.conversation?.participants?.find(
        (p) => p.userId === participantId,
      ) ||
      participantDetails;

    return other?.profileImage?.url || undefined;
  }, [
    isGroup,
    propertyData,
    conversationMeta,
    inboxEntryForParticipant,
    participantDetails,
    currentUserId,
    participantId,
  ]);

  const headerParticipants = useMemo(() => {
    if (!isGroup) return undefined;

    const parts =
      conversationMeta?.participants ||
      inboxEntryForParticipant?.conversation?.participants ||
      [];

    return parts
      .filter((p) => p.userId !== currentUserId)
      .map((p) => ({
        url: (p.profileImage as any)?.url || null,
        name: `${p.firstName} ${p.lastName}`,
      }));
  }, [isGroup, conversationMeta, inboxEntryForParticipant, currentUserId]);

  const otherParticipantId = useMemo(() => {
    if (participantId) return participantId;
    if (!conversationMeta?.participants) return null;
    const other = conversationMeta.participants.find(
      (p) => p.userId !== currentUserId,
    );
    return other?.userId || null;
  }, [participantId, conversationMeta, currentUserId]);

  const { data: isUserBlocked } = useQuery({
    queryKey: ["isUserBlocked", otherParticipantId],
    queryFn: () => otherParticipantId ? chatService.isUserBlocked(otherParticipantId) : Promise.resolve(false),
    enabled: !!otherParticipantId,
  });

  const handleBlockUser = useCallback(async () => {
    if (!otherParticipantId) return;
    try {
      await chatService.blockUser(otherParticipantId);
      queryClient.invalidateQueries({ queryKey: ["inbox"] });
      queryClient.invalidateQueries({ queryKey: ["isUserBlocked", otherParticipantId] });
    } catch (error) {
      console.error("Failed to block user:", error);
    }
  }, [otherParticipantId, queryClient, router]);

  const handleUnblockUser = useCallback(async () => {
    if (!otherParticipantId) return;
    try {
      await chatService.unblockUser(otherParticipantId);
      queryClient.invalidateQueries({ queryKey: ["inbox"] });
      queryClient.invalidateQueries({ queryKey: ["isUserBlocked", otherParticipantId] });
    } catch (error) {
      console.error("Failed to unblock user:", error);
    }
  }, [otherParticipantId, queryClient]);

  const handleLeaveGroup = useCallback(async () => {
    if (!activeConversationId) return;
    try {
      await chatService.leaveGroup(activeConversationId);
      queryClient.invalidateQueries({ queryKey: ["inbox"] });
      router.back();
    } catch (error) {
      console.error("Failed to leave group:", error);
    }
  }, [activeConversationId, queryClient, router]);



  const isOnline = otherParticipantId
    ? userPresence[otherParticipantId] === "online"
    : false;

  return (
    <GuestAuthRequired>
      <Animated.View
        style={[{ flex: 1, backgroundColor: "white" }, containerStyle]}
      >
        <ChatRoomHeader
          name={headerName}
          avatar={headerAvatar}
          isOnline={isOnline}
          isTyping={isOtherTyping}
          propertyId={conversationMeta?.property || propertyId}
          isGroup={isGroup}
          participants={headerParticipants}
          otherParticipantId={otherParticipantId}
          conversationId={activeConversationId}
          onBlockUser={handleBlockUser}
          onUnblockUser={handleUnblockUser}
          onLeaveGroup={handleLeaveGroup}
          isBlocked={isUserBlocked}
        />

        {/* Messages */}
        <View className="flex-1">
          {isLoading ? (
            <View className="flex-1 items-center justify-center">
              <ActivityIndicator size="large" color="#000" />
            </View>
          ) : (
            <FlashList
              ref={flatListRef}
              data={[...messages].reverse()}
              keyExtractor={(item: any, index: number) => item.id || index.toString()}
              renderItem={renderItem}
              contentContainerStyle={{ paddingVertical: 20 }}
              showsVerticalScrollIndicator={false}
              inverted={true}
              onEndReached={() => {
                if (hasNextPage && !isFetchingNextPage) {
                  fetchNextPage();
                }
              }}
              onEndReachedThreshold={0.5}
              ListFooterComponent={
                isFetchingNextPage ? (
                  <ActivityIndicator size="small" color="#000" />
                ) : null
              }
            />
          )}
          {!isGroup && isUserBlocked ? (
            <View className="px-4 py-6 border-t border-black/10">
              <Pressable
                onPress={handleUnblockUser}
                className="flex-row items-center justify-center px-4 py-3 border border-gray-200 rounded-full active:opacity-80"
              >
                <CustomText className="text-gray-600 font-medium">Unblock User</CustomText>
              </Pressable>
            </View>
          ) : (
            <MessageInput
              message={message}
              onMessageChange={setMessage}
              onSend={handleSend}
              onPlusPress={() => console.log("Plus pressed")}
              bottomInset={bottom}
              disabled={!isGroup && isUserBlocked}
            />
          )}
        </View>

        {/* Keyboard Padding */}
        <Animated.View style={keyboardPadding} />
      </Animated.View>
    </GuestAuthRequired>
  );
}
