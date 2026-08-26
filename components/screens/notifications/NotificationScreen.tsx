import React, { useMemo } from "react";
import {
  View,
  ScrollView,
  Pressable,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { router } from "expo-router";
import CustomText from "@/components/text/CustomText";
import useInsets from "@/hooks/useInsets";
import useScreenSize from "@/hooks/useScreenSize";
import BackIcon from "@/assets/icons/BackIcon";
import CheckIcon from "@/assets/icons/notifications/CheckIcon";
import ClockIcon from "@/assets/icons/notifications/ClockIcon";
import FileIcon from "@/assets/icons/notifications/FileIcon";
import HomeIcon from "@/assets/icons/notifications/HomeIcon";
import LineDownIcon from "@/assets/icons/notifications/LineDownIcon";
import NotificationItem from "./NotificationItem";
import {
  useMutation,
  useQueryClient,
  useInfiniteQuery,
} from "@tanstack/react-query";
import { notificationService } from "@/lib/services/notificationService";
import moment from "moment";
import { Notification } from "@/lib/graphql/graphql.schema";
import { useAuthStore } from "@/store";

const getIcon = (type: string) => {
  switch (type) {
    case "OFFER_APPROVED":
    case "TOUR_CONFIRMED":
      return <CheckIcon size={20} color="#111827" />;
    case "TOUR_REMINDER":
    case "VISIT_REMINDER":
      return <ClockIcon size={20} color="#111827" />;
    case "PREQUAL_APPROVED":
    case "DOCUMENT_SHARED":
      return <FileIcon size={20} color="#111827" />;
    case "PROPERTY_LIVE":
      return <HomeIcon size={20} color="#111827" />;
    case "PRICE_REDUCED":
      return <LineDownIcon size={20} color="#111827" />;
    case "ContractMilestone":
      return <ClockIcon size={20} color="#111827" />;
    default:
      return <FileIcon size={20} color="#111827" />;
  }
};

interface NotificationScreenProps {
  showBackButton?: boolean;
}

const NotificationScreen = ({ showBackButton = true }: NotificationScreenProps) => {
  const { top, bottom } = useInsets();
  const { hp } = useScreenSize();
  const queryClient = useQueryClient();

  const user = useAuthStore((state) => state.user);

  const {
    data,
    isLoading,
    refetch,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["notifications", user?.id],
    queryFn: async ({ pageParam = 0 }) => {
      const items = await notificationService.myNotifications(20, pageParam);
      return items;
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, pages) => {
      const pageSize = 20;
      if (lastPage.length < pageSize) return undefined;
      const totalSoFar = pages.reduce((sum, p) => sum + p.length, 0);
      return totalSoFar;
    },
  });

  const notifications: Notification[] = useMemo(
    () => data?.pages.flatMap((p) => p) ?? [],
    [data],
  );
  const markReadMutation = useMutation({
    mutationFn: (id: string) => notificationService.markNotificationRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["unreadNotificationCount", user?.id] });
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: () => notificationService.markAllNotificationsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["unreadNotificationCount"] });
    },
  });

  const handleNotificationPress = (item: Notification) => {
    if (!item.isRead) {
      markReadMutation.mutate(item.id);
    }
    const type = item.type;
    const metadata: any = item.metadata || {};
    if (type === "System" && metadata.propertyId) {
      router.navigate({
        pathname: `/listing/[id]`,
        params: { id: String(metadata.propertyId) },
      });
      return;
    }
    if (type === "Tour") {
      return;
    }

    if (type === "ContractMilestone") {
      if (metadata.contractId) {
        router.navigate({
          pathname: "/contracts/[contractId]",
          params: { contractId: metadata.contractId },
        });
      }
      return;
    }

    console.log(type);
    if (type === "Inspection") {
      if (metadata?.propertyId) {
        router.navigate({
          pathname: "/inspection",
          params: {
            propertyId: metadata.propertyId,
          },
        });
      }
      return;
    }

    if (type === "Repair") {
      if (metadata?.repairRequestId) {
        router.navigate({
          pathname: "/inspection/repairs/[id]/compare",
          params: { id: metadata.repairRequestId },
        });
      } else if (metadata?.propertyId) {
        router.navigate({
          pathname: "/inspection/repairs",
          params: {
            propertyId: metadata.propertyId,
          },
        });
      } else {
        router.navigate("/inspection/provider-appointments");
      }
      return;
    }
  };

  const getSectionLabel = (date: any) => {
    if (!date) return "";
    const mDate = moment(date);
    if (mDate.isSame(moment(), "day")) return "Today";
    if (mDate.isSame(moment().subtract(1, "day"), "day")) return "Yesterday";
    if (mDate.isAfter(moment().subtract(7, "days"))) return "This week";
    if (mDate.isAfter(moment().subtract(30, "days"))) return "This month";
    return mDate.format("MMMM YYYY");
  };

  return (
    <View className="flex-1 bg-white">
      {/* Header */}
      <View
        style={{ paddingTop: top + 10 }}
        className="px-5 pb-4 flex-row items-center justify-between border-b border-gray-100"
      >
        <View className="flex-row items-center">
          {showBackButton ? (
            <Pressable
              onPress={() => router.back()}
              className="w-12 h-12 rounded-full border border-black/10 items-center justify-center"
            >
              <BackIcon />
            </Pressable>
          ) : null}
          <CustomText
            size={hp(2.4)}
            className={showBackButton ? "ml-4 tracking-tight font-bold" : "tracking-tight font-bold"}
          >
            Notifications
          </CustomText>
        </View>

        {notifications.some((n) => !n.isRead) && (
          <Pressable
            onPress={() => markAllReadMutation.mutate()}
            disabled={markAllReadMutation.isPending}
          >
            <CustomText size={14} className="text-primary font-medium">
              Mark all as read
            </CustomText>
          </Pressable>
        )}
      </View>

      {/* Content */}
      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#000" />
        </View>
      ) : (
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: bottom + 20 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
          }
        >
          {notifications.length === 0 ? (
            <View className="flex-1 items-center justify-center pt-20">
              <CustomText className="text-black/40">
                No notifications yet
              </CustomText>
            </View>
          ) : (
            notifications.map((item, idx) => {
              const currentLabel = getSectionLabel(item.createdAt);
              const prevLabel =
                idx > 0
                  ? getSectionLabel(notifications[idx - 1].createdAt)
                  : null;
              const showHeader = currentLabel !== prevLabel;

              return (
                <View key={item.id}>
                  {showHeader && (
                    <View className="px-5 py-4">
                      <CustomText
                        size={14}
                        className="text-black/60 tracking-tight"
                      >
                        {currentLabel}
                      </CustomText>
                    </View>
                  )}
                  <NotificationItem
                    title={item.title}
                    meta={
                      (item.metadata as any)?.isAiPersona ? (
                        <View className="self-start flex-row items-center bg-amber-50 border border-amber-200 rounded-full px-3 py-1">
                          <View className="w-2 h-2 rounded-full bg-amber-600 mr-2" />
                          <CustomText className="text-amber-800 font-semibold" size={11}>
                            AI Assistant
                          </CustomText>
                          {(item.metadata as any)?.personaName ? (
                            <CustomText className="text-amber-700 ml-2" size={11}>
                              · {(item.metadata as any).personaName}
                            </CustomText>
                          ) : null}
                        </View>
                      ) : null
                    }
                    message={item.message || ""}
                    time={moment(item.createdAt).fromNow()}
                    unread={!item.isRead}
                    Icon={getIcon(item.type)}
                    onPress={() => handleNotificationPress(item)}
                  />
                </View>
              );
            })
          )}
          {hasNextPage && (
            <View className="px-5 py-6">
              <Pressable
                onPress={() => fetchNextPage()}
                disabled={isFetchingNextPage}
                className="px-4 py-3 rounded-[12px] border border-black/10 items-center justify-center"
              >
                <CustomText className="text-primary font-medium">
                  {isFetchingNextPage ? "Loading..." : "Load More"}
                </CustomText>
              </Pressable>
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
};

export default NotificationScreen;
