import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { router, useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft } from "lucide-react-native";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import useInsets from "@/hooks/useInsets";
import { professionalService } from "@/lib/services/professionalService";
import { repairService } from "@/lib/services/repairService";
import Toast from "react-native-toast-message";
import { cn } from "@/utils/cn";

export default function GetQuotesScreen() {
  const { top, bottom } = useInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [selected, setSelected] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const { data: repair, isLoading: repairLoading } = useQuery({
    queryKey: ["repairRequest", id],
    queryFn: () => repairService.getRepairRequest(id as string),
    enabled: !!id,
  });

  const { data: contractors = [], isLoading } = useQuery({
    queryKey: ["contractors", repair?.trade],
    queryFn: async () => {
      const response = await professionalService.getProfessionals({
        type: "Contractor",
        page: 1,
        limit: 30,
        professionalFilter: {},
      });
      if (!response.success || !response.data) return [];
      return response.data.data.map((user: any) => ({
        id: user.id,
        name: `${user.firstName || ""} ${user.lastName || ""}`.trim() || "Contractor",
        city: user.userDetails?.address?.city,
        state: user.userDetails?.address?.state,
      }));
    },
  });

  const toggle = (contractorId: string) => {
    setSelected((prev) =>
      prev.includes(contractorId)
        ? prev.filter((x) => x !== contractorId)
        : [...prev, contractorId],
    );
  };

  const handleSend = async () => {
    if (!id || selected.length === 0) {
      Toast.show({
        type: "error",
        text1: "Select contractors",
        text2: "Invite at least one contractor.",
      });
      return;
    }
    try {
      setSubmitting(true);
      const deadline = new Date();
      deadline.setDate(deadline.getDate() + 5);
      await repairService.requestQuotes(id, selected, deadline);
      Toast.show({
        type: "success",
        text1: "Quote requests sent",
        text2: "Contractors can accept and submit bids.",
      });
      router.replace({
        pathname: "/inspection/repairs/[id]/compare",
        params: { id },
      });
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: "Could not send requests",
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
          Get Quotes
        </CustomText>
      </View>

      {repairLoading || isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#000" />
        </View>
      ) : (
        <>
          <ScrollView
            contentContainerStyle={{ padding: 20, paddingBottom: bottom + 120 }}
          >
            <CustomText className="font-bold mb-2" size={28}>
              {repair?.trade || "Repair"} quotes
            </CustomText>
            <CustomText className="text-gray-500 mb-6" size={15}>
              Homello sends the same scope to every contractor so bids are easier to compare.
            </CustomText>

            {(repair?.items || []).map((item: any) => (
              <View
                key={item.findingId}
                className="mb-2 border border-gray-100 rounded-xl px-3 py-3"
              >
                <CustomText className="font-medium" size={14}>
                  {item.title}
                </CustomText>
                {!!item.severity && (
                  <CustomText className="text-gray-500" size={12}>
                    {item.severity}
                  </CustomText>
                )}
              </View>
            ))}

            <CustomText className="font-bold mt-6 mb-3" size={16}>
              Invite contractors
            </CustomText>
            {contractors.map((c) => {
              const on = selected.includes(c.id);
              return (
                <Pressable
                  key={c.id}
                  onPress={() => toggle(c.id)}
                  className={cn(
                    "mb-3 p-4 rounded-2xl border",
                    on ? "border-black bg-gray-50" : "border-gray-200",
                  )}
                >
                  <CustomText className="font-bold" size={16}>
                    {c.name}
                  </CustomText>
                  <CustomText className="text-gray-500 mt-1" size={13}>
                    {[c.city, c.state].filter(Boolean).join(", ") || "Contractor"}
                  </CustomText>
                </Pressable>
              );
            })}
          </ScrollView>

          <View
            style={{ paddingBottom: bottom + 16 }}
            className="absolute bottom-0 left-0 right-0 px-5 pt-3 bg-white border-t border-gray-100"
          >
            <CustomButton
              label="Send Quote Requests"
              onPress={handleSend}
              loading={submitting}
            />
          </View>
        </>
      )}
    </View>
  );
}
