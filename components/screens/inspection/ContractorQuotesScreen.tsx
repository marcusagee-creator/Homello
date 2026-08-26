import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  TextInput,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft } from "lucide-react-native";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import useInsets from "@/hooks/useInsets";
import { repairService } from "@/lib/services/repairService";
import Toast from "react-native-toast-message";

export default function ContractorQuotesScreen() {
  const { top, bottom } = useInsets();
  const [amountById, setAmountById] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const { data = [], isLoading, refetch, isRefetching } = useQuery({
    queryKey: ["myContractorQuoteRequests"],
    queryFn: () => repairService.myContractorQuoteRequests(),
  });

  const respond = async (id: string, accept: boolean) => {
    try {
      setBusyId(id);
      await repairService.respondToQuoteRequest(id, accept);
      Toast.show({
        type: "success",
        text1: accept ? "Quote request accepted" : "Declined",
      });
      await refetch();
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: "Could not respond",
        text2: error?.message || "Please try again",
      });
    } finally {
      setBusyId(null);
    }
  };

  const submitBid = async (quoteRequestId: string) => {
    const raw = amountById[quoteRequestId];
    const amount = Number(raw?.replace(/[^0-9.]/g, ""));
    if (!Number.isFinite(amount) || amount <= 0) {
      Toast.show({ type: "error", text1: "Enter a valid bid amount" });
      return;
    }
    try {
      setBusyId(quoteRequestId);
      await repairService.submitBid({ quoteRequestId, amount });
      Toast.show({ type: "success", text1: "Bid submitted" });
      await refetch();
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: "Could not submit bid",
        text2: error?.message || "Please try again",
      });
    } finally {
      setBusyId(null);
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
          Quote Requests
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
          {data.length === 0 ? (
            <CustomText className="text-gray-500" size={14}>
              No quote requests yet.
            </CustomText>
          ) : (
            data.map((q: any) => (
              <View key={q.id} className="border border-gray-200 rounded-2xl p-4 mb-3">
                <CustomText className="font-bold" size={16}>
                  Quote request
                </CustomText>
                <CustomText className="text-gray-500 mt-1" size={13}>
                  Status: {q.status}
                </CustomText>
                {q.status === "Pending" && (
                  <View className="flex-row gap-2 mt-4">
                    <CustomButton
                      className="flex-1"
                      label="Accept"
                      loading={busyId === q.id}
                      onPress={() => respond(q.id, true)}
                    />
                    <CustomButton
                      className="flex-1 bg-white border border-gray-200"
                      textClassName="text-black"
                      label="Decline"
                      loading={busyId === q.id}
                      onPress={() => respond(q.id, false)}
                    />
                  </View>
                )}
                {(q.status === "Accepted" || q.status === "Pending") && (
                  <View className="mt-4">
                    <TextInput
                      value={amountById[q.id] || ""}
                      onChangeText={(v) =>
                        setAmountById((prev) => ({ ...prev, [q.id]: v }))
                      }
                      placeholder="Bid amount"
                      keyboardType="decimal-pad"
                      className="border border-gray-200 rounded-xl px-4 py-3 mb-3"
                    />
                    <CustomButton
                      label="Submit Bid"
                      loading={busyId === q.id}
                      onPress={() => submitBid(q.id)}
                    />
                  </View>
                )}
              </View>
            ))
          )}
        </ScrollView>
      )}
    </View>
  );
}
