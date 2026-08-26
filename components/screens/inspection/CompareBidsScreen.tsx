import React, { useState } from "react";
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
import { ChevronLeft } from "lucide-react-native";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import useInsets from "@/hooks/useInsets";
import { repairService } from "@/lib/services/repairService";
import Toast from "react-native-toast-message";
import { cn } from "@/utils/cn";

export default function CompareBidsScreen() {
  const { top, bottom } = useInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [selectedBidId, setSelectedBidId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const { data: bids = [], isLoading, refetch, isRefetching } = useQuery({
    queryKey: ["compareBids", id],
    queryFn: () => repairService.compareBids(id as string),
    enabled: !!id,
  });

  const handleSelect = async () => {
    if (!id || !selectedBidId) {
      Toast.show({ type: "error", text1: "Select a contractor bid" });
      return;
    }
    try {
      setSubmitting(true);
      await repairService.selectContractor(id, selectedBidId);
      Toast.show({
        type: "success",
        text1: "Contractor selected",
        text2: "Next: schedule the repair appointment.",
      });
      router.replace({
        pathname: "/inspection/repairs/[id]/schedule",
        params: { id },
      });
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: "Could not select contractor",
        text2: error?.message || "Please try again",
      });
    } finally {
      setSubmitting(false);
    }
  };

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
          Compare Bids
        </CustomText>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#000" />
        </View>
      ) : (
        <>
          <ScrollView
            contentContainerStyle={{ padding: 20, paddingBottom: bottom + 120 }}
            refreshControl={
              <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
            }
          >
            <CustomText className="font-bold mb-2" size={28}>
              Compare quotes
            </CustomText>
            <CustomText className="text-gray-500 mb-6" size={15}>
              Reliability reflects Homello activity after a contractor accepts work — not declines.
            </CustomText>

            <View className="flex-row mb-3 px-1">
              <CustomText className="flex-1 text-gray-500" size={12}>
                Contractor
              </CustomText>
              <CustomText className="w-[70px] text-gray-500" size={12}>
                Bid
              </CustomText>
              <CustomText className="w-[70px] text-gray-500" size={12}>
                Avail.
              </CustomText>
              <CustomText className="w-[50px] text-gray-500 text-right" size={12}>
                Rel.
              </CustomText>
            </View>

            {bids.length === 0 ? (
              <CustomText className="text-gray-500" size={14}>
                No bids yet. Invite contractors or pull to refresh.
              </CustomText>
            ) : (
              bids.map((bid: any) => {
                const on = selectedBidId === bid.id;
                return (
                  <Pressable
                    key={bid.id}
                    onPress={() => setSelectedBidId(bid.id)}
                    className={cn(
                      "border rounded-2xl p-4 mb-3 flex-row items-center",
                      on ? "border-black bg-gray-50" : "border-gray-200",
                    )}
                  >
                    <View className="flex-1 pr-2">
                      <CustomText className="font-bold" size={15}>
                        {bid.contractorName || "Contractor"}
                      </CustomText>
                      {!!bid.notes && (
                        <CustomText className="text-gray-500 mt-1" size={12} numberOfLines={2}>
                          {bid.notes}
                        </CustomText>
                      )}
                    </View>
                    <CustomText className="w-[70px] font-medium" size={14}>
                      ${Number(bid.amount).toLocaleString()}
                    </CustomText>
                    <CustomText className="w-[70px] text-gray-600" size={12}>
                      {bid.earliestAvailability
                        ? moment(bid.earliestAvailability).format("MMM D")
                        : "—"}
                    </CustomText>
                    <CustomText className="w-[50px] text-right font-medium" size={13}>
                      {bid.reliabilityPercent != null
                        ? `${Math.round(bid.reliabilityPercent)}%`
                        : "—"}
                    </CustomText>
                  </Pressable>
                );
              })
            )}

            <CustomButton
              className="mt-2 bg-white border border-gray-200"
              textClassName="text-black"
              label="Invite more contractors"
              onPress={() =>
                router.push({
                  pathname: "/inspection/repairs/[id]/quotes",
                  params: { id: id as string },
                })
              }
            />
          </ScrollView>

          <View
            style={{ paddingBottom: bottom + 16 }}
            className="absolute bottom-0 left-0 right-0 px-5 pt-3 bg-white border-t border-gray-100"
          >
            <CustomButton
              label="Select Contractor"
              onPress={handleSelect}
              loading={submitting}
            />
          </View>
        </>
      )}
    </View>
  );
}
