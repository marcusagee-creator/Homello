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
import { useInspectionStore } from "@/store/useInspectionStore";
import Toast from "react-native-toast-message";
import { cn } from "@/utils/cn";

export default function ScheduleInspectionScreen() {
  const { top, bottom } = useInsets();
  const params = useLocalSearchParams<{
    propertyId?: string;
    id?: string;
  }>();
  const propertyId = (params.propertyId || params.id) as string | undefined;
  const setPropertyId = useInspectionStore((s) => s.setPropertyId);
  const setInspector = useInspectionStore((s) => s.setInspector);
  const selectedId = useInspectionStore((s) => s.inspectorId);
  const [mode, setMode] = useState<"find" | "mine">("find");

  React.useEffect(() => {
    if (propertyId) setPropertyId(propertyId);
  }, [propertyId, setPropertyId]);

  const { data: inspectors = [], isLoading } = useQuery({
    queryKey: ["inspectors"],
    queryFn: async () => {
      const response = await professionalService.getProfessionals({
        type: "Inspector",
        page: 1,
        limit: 30,
        professionalFilter: {},
      });
      if (!response.success || !response.data) return [];
      return response.data.data.map((user: any) => ({
        id: user.id,
        name: `${user.firstName || ""} ${user.lastName || ""}`.trim() || "Inspector",
        city: user.userDetails?.address?.city,
        state: user.userDetails?.address?.state,
      }));
    },
  });

  const handleContinue = () => {
    if (!propertyId) {
      Toast.show({
        type: "error",
        text1: "Missing property",
        text2: "Open schedule from a property listing.",
      });
      return;
    }
    if (!selectedId) {
      Toast.show({
        type: "error",
        text1: "Choose an inspector",
        text2: "Select an inspector to continue.",
      });
      return;
    }
    const selected = inspectors.find((i) => i.id === selectedId);
    if (selected) setInspector(selected.id, selected.name);
    router.push({
      pathname: "/inspection/time",
      params: { propertyId },
    });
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
          Schedule Inspection
        </CustomText>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: bottom + 100, paddingHorizontal: 20 }}
        showsVerticalScrollIndicator={false}
      >
        <CustomText className="mt-6 font-bold" size={28}>
          Choose inspector
        </CustomText>
        <CustomText className="text-gray-500 mt-2 mb-6" size={15}>
          Use a Homello inspector or continue with someone you already work with.
        </CustomText>

        <View className="flex-row gap-2 mb-6">
          {(["find", "mine"] as const).map((key) => (
            <Pressable
              key={key}
              onPress={() => setMode(key)}
              className={cn(
                "flex-1 py-3 rounded-2xl border items-center",
                mode === key ? "bg-black border-black" : "border-gray-200",
              )}
            >
              <CustomText
                className={mode === key ? "text-white font-bold" : "text-gray-700"}
                size={14}
              >
                {key === "find" ? "Find Inspectors" : "My Inspector"}
              </CustomText>
            </Pressable>
          ))}
        </View>

        {isLoading ? (
          <ActivityIndicator color="#000" />
        ) : inspectors.length === 0 ? (
          <CustomText className="text-gray-500" size={14}>
            No inspectors available yet. Ask your agent to invite one, or try again later.
          </CustomText>
        ) : (
          inspectors.map((inspector) => {
            const selected = selectedId === inspector.id;
            return (
              <Pressable
                key={inspector.id}
                onPress={() => setInspector(inspector.id, inspector.name)}
                className={cn(
                  "mb-3 p-4 rounded-2xl border",
                  selected ? "border-black bg-gray-50" : "border-gray-200",
                )}
              >
                <CustomText className="font-bold" size={16}>
                  {inspector.name}
                </CustomText>
                <CustomText className="text-gray-500 mt-1" size={13}>
                  {[inspector.city, inspector.state].filter(Boolean).join(", ") ||
                    "Homello Inspector"}
                </CustomText>
              </Pressable>
            );
          })
        )}
      </ScrollView>

      <View
        style={{ paddingBottom: bottom + 16 }}
        className="absolute bottom-0 left-0 right-0 px-5 pt-3 bg-white border-t border-gray-100"
      >
        <CustomButton label="Continue" onPress={handleContinue} />
      </View>
    </View>
  );
}
