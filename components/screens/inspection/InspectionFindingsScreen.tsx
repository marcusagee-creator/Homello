import React, { useEffect, useMemo, useState } from "react";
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
import {
  inspectionService,
  InspectionFindingInput,
} from "@/lib/services/inspectionService";
import Toast from "react-native-toast-message";
import { cn } from "@/utils/cn";

export default function InspectionFindingsScreen() {
  const { top, bottom } = useInsets();
  const params = useLocalSearchParams<{
    inspectionId: string;
    propertyId?: string;
  }>();
  const [findings, setFindings] = useState<InspectionFindingInput[]>([]);
  const [saving, setSaving] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["inspection", params.inspectionId],
    queryFn: () => inspectionService.getById(params.inspectionId as string),
    enabled: !!params.inspectionId,
  });

  useEffect(() => {
    if (data?.findings) {
      setFindings(
        data.findings.map((f: any) => ({
          id: f.id,
          title: f.title,
          severity: f.severity || "Moderate",
          trade: f.trade,
          notes: f.notes,
          photoUrls: f.photoUrls || [],
          selectedForRepair: !!f.selectedForRepair,
          source: f.source || "report",
        })),
      );
    }
  }, [data]);

  const selectedCount = useMemo(
    () => findings.filter((f) => f.selectedForRepair).length,
    [findings],
  );

  const toggle = (id: string, selected: boolean) => {
    setFindings((prev) =>
      prev.map((f) =>
        f.id === id ? { ...f, selectedForRepair: selected } : f,
      ),
    );
  };

  const handleCreate = async () => {
    if (!params.inspectionId) return;
    if (selectedCount === 0) {
      Toast.show({
        type: "error",
        text1: "Select repairs",
        text2: "Choose at least one finding to create a repair request.",
      });
      return;
    }
    try {
      setSaving(true);
      await inspectionService.updateFindings(params.inspectionId, findings);
      await inspectionService.createRepairRequestsFromFindings(
        params.inspectionId,
      );
      Toast.show({
        type: "success",
        text1: "Repair requests created",
        text2: "Grouped by trade on the Repair Board.",
      });
      router.replace({
        pathname: "/inspection/repairs",
        params: {
          propertyId: params.propertyId || data?.propertyId,
        },
      });
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: "Could not create repairs",
        text2: error?.message || "Please try again",
      });
    } finally {
      setSaving(false);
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
          Review Findings
        </CustomText>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#000" />
        </View>
      ) : (
        <>
          <ScrollView
            contentContainerStyle={{
              padding: 20,
              paddingBottom: bottom + 120,
            }}
          >
            <CustomText className="font-bold mb-2" size={28}>
              Choose what needs a bid
            </CustomText>
            <CustomText className="text-gray-500 mb-6" size={15}>
              Select items to send to contractors. Skip anything you will handle yourself.
            </CustomText>

            {findings.length === 0 ? (
              <CustomText className="text-gray-500" size={14}>
                No repair findings yet. Upload an inspection report first.
              </CustomText>
            ) : (
              findings.map((finding) => (
                <View
                  key={finding.id}
                  className="border border-gray-200 rounded-2xl p-4 mb-3"
                >
                  <View className="flex-row justify-between items-start gap-3">
                    <View className="flex-1">
                      <CustomText className="font-bold" size={16}>
                        {finding.title}
                      </CustomText>
                      <CustomText className="text-gray-500 mt-1" size={13}>
                        {finding.severity}
                        {finding.trade ? ` · ${finding.trade}` : ""}
                      </CustomText>
                      {!!finding.notes && (
                        <CustomText className="text-gray-600 mt-2" size={13}>
                          {finding.notes}
                        </CustomText>
                      )}
                    </View>
                  </View>
                  <View className="flex-row gap-2 mt-4">
                    <Pressable
                      onPress={() => toggle(finding.id, true)}
                      className={cn(
                        "flex-1 py-3 rounded-xl border items-center",
                        finding.selectedForRepair
                          ? "bg-black border-black"
                          : "border-gray-200",
                      )}
                    >
                      <CustomText
                        className={
                          finding.selectedForRepair
                            ? "text-white font-bold"
                            : "text-gray-700"
                        }
                        size={14}
                      >
                        Select
                      </CustomText>
                    </Pressable>
                    <Pressable
                      onPress={() => toggle(finding.id, false)}
                      className={cn(
                        "flex-1 py-3 rounded-xl border items-center",
                        !finding.selectedForRepair
                          ? "bg-gray-100 border-gray-300"
                          : "border-gray-200",
                      )}
                    >
                      <CustomText className="text-gray-700" size={14}>
                        Skip
                      </CustomText>
                    </Pressable>
                  </View>
                </View>
              ))
            )}
          </ScrollView>

          <View
            style={{ paddingBottom: bottom + 16 }}
            className="absolute bottom-0 left-0 right-0 px-5 pt-3 bg-white border-t border-gray-100"
          >
            <CustomButton
              label={`Create Repair Request${selectedCount ? ` (${selectedCount})` : ""}`}
              onPress={handleCreate}
              loading={saving}
            />
          </View>
        </>
      )}
    </View>
  );
}
