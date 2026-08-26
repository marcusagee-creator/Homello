import React from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { router, useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import moment from "moment";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import CustomText from "@/components/text/CustomText";
import useInsets from "@/hooks/useInsets";
import { repairService } from "@/lib/services/repairService";

function routeForRepair(item: any) {
  const status = item.repair?.status;
  const id = item.repair?.id;
  if (!id) return null;
  if (["Draft", "AwaitingQuotes"].includes(status)) {
    return { pathname: "/inspection/repairs/[id]/quotes" as const, params: { id } };
  }
  if (status === "QuotesReady") {
    return { pathname: "/inspection/repairs/[id]/compare" as const, params: { id } };
  }
  if (status === "ContractorSelected") {
    return { pathname: "/inspection/repairs/[id]/schedule" as const, params: { id } };
  }
  if (["Scheduled", "InProgress", "AwaitingClientConfirm"].includes(status)) {
    return { pathname: "/inspection/repairs/[id]/complete" as const, params: { id } };
  }
  return { pathname: "/inspection/repairs/[id]/complete" as const, params: { id } };
}

export default function RepairBoardScreen() {
  const { top, bottom } = useInsets();
  const params = useLocalSearchParams<{
    propertyId: string;
  }>();

  const { data = [], isLoading, refetch, isRefetching } = useQuery({
    queryKey: ["repairBoard", params.propertyId],
    queryFn: () => repairService.getBoard(params.propertyId as string),
    enabled: !!params.propertyId,
  });

  return (
    <View className="flex-1 bg-white">
      <StatusBar style="dark" />
      <View
        style={{ paddingTop: top + 10 }}
        className="px-5 pb-4 flex-row items-center border-b border-gray-100"
      >
        <Pressable
          onPress={() => router.back()}
          className="w-10 h-10 items-center justify-center rounded-full border border-gray-200"
        >
          <ChevronLeft size={24} color="#000" />
        </Pressable>
        <CustomText className="ml-4 font-bold" size={20}>
          Repairs
        </CustomText>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#000" />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: 20, paddingBottom: bottom + 40 }}
          refreshControl={
            <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
          }
        >
          <CustomText className="font-bold mb-2" size={28}>
            Repair Board
          </CustomText>
          <CustomText className="text-gray-500 mb-6" size={15}>
            One place for every repair on this property.
          </CustomText>

          {data.length === 0 ? (
            <CustomText className="text-gray-500" size={14}>
              No repair requests yet. Review inspection findings to create them.
            </CustomText>
          ) : (
            <>
              <View className="flex-row mb-3 px-1">
                <CustomText className="flex-1 text-gray-500 font-medium" size={12}>
                  Repair
                </CustomText>
                <CustomText className="w-[90px] text-gray-500 font-medium" size={12}>
                  Status
                </CustomText>
                <CustomText className="w-[110px] text-gray-500 font-medium text-right" size={12}>
                  Next
                </CustomText>
              </View>
              {data.map((item: any) => {
                const target = routeForRepair(item);
                const apptLabel =
                  item.appointment?.date && item.repair?.status === "Scheduled"
                    ? `Scheduled ${moment(item.appointment.date).format("MMM D")}`
                    : item.repair?.status;
                return (
                  <Pressable
                    key={item.repair.id}
                    onPress={() => target && router.push(target)}
                    className="border border-gray-200 rounded-2xl p-4 mb-3 flex-row items-center"
                  >
                    <View className="flex-1 pr-2">
                      <CustomText className="font-bold" size={16}>
                        {item.repair.trade}
                      </CustomText>
                      <CustomText className="text-gray-500 mt-1" size={12}>
                        {item.repair.items?.length || 0} item
                        {(item.repair.items?.length || 0) === 1 ? "" : "s"}
                        {item.bidCount ? ` · ${item.bidCount} quotes` : ""}
                      </CustomText>
                    </View>
                    <View className="w-[90px]">
                      <CustomText className="text-gray-700" size={12}>
                        {apptLabel}
                      </CustomText>
                    </View>
                    <View className="w-[110px] flex-row items-center justify-end gap-1">
                      <CustomText className="text-black font-medium text-right" size={12}>
                        {item.repair.nextAction || "View"}
                      </CustomText>
                      <ChevronRight size={16} color="#111" />
                    </View>
                  </Pressable>
                );
              })}
            </>
          )}
        </ScrollView>
      )}
    </View>
  );
}
