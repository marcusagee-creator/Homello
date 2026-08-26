import React, { useMemo } from "react";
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
import { inspectionService } from "@/lib/services/inspectionService";

function primaryAction(inspection: any | null) {
  if (!inspection || inspection.appointmentStatus === "NotScheduled") {
    return {
      label: "Schedule Inspection",
      description: "Inspection is not scheduled yet.",
      route: "schedule" as const,
    };
  }
  if (inspection.appointmentStatus === "Requested") {
    return {
      label: "Waiting for inspector",
      description: "Requested — not confirmed until the inspector accepts.",
      route: null,
    };
  }
  if (
    ["Confirmed", "OnTheWay"].includes(inspection.appointmentStatus) &&
    !inspection.reportUploaded
  ) {
    return {
      label: "Upload Report",
      description: "Inspection is confirmed. Upload the report when ready.",
      route: "report" as const,
    };
  }
  if (inspection.reportUploaded) {
    const hasSelected = (inspection.findings || []).some(
      (f: any) => f.selectedForRepair,
    );
    return {
      label: hasSelected ? "View Repairs" : "Review Findings",
      description: "Inspection complete. Review findings and select repairs.",
      route: hasSelected ? ("repairs" as const) : ("findings" as const),
    };
  }
  return {
    label: "Upload Report",
    description: "Continue the inspection workflow.",
    route: "report" as const,
  };
}

export default function InspectionHubScreen() {
  const { top, bottom } = useInsets();
  const params = useLocalSearchParams<{
    propertyId?: string;
    id?: string;
  }>();
  const propertyId = (params.propertyId || params.id) as string | undefined;

  const { data: inspection, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ["inspectionHub", propertyId],
    queryFn: () => inspectionService.getActiveForProperty(propertyId as string),
    enabled: !!propertyId,
  });

  const action = useMemo(() => primaryAction(inspection), [inspection]);
  const resolvedPropertyId = inspection?.propertyId || propertyId;

  const go = () => {
    if (!action.route || !resolvedPropertyId) return;
    if (action.route === "schedule") {
      router.push({
        pathname: "/inspection/schedule",
        params: { propertyId: resolvedPropertyId },
      });
      return;
    }
    if (action.route === "report") {
      router.push({
        pathname: "/inspection/report",
        params: {
          id: resolvedPropertyId,
          inspectionId: inspection?.id,
          isMls: "false",
        },
      });
      return;
    }
    if (action.route === "findings") {
      router.push({
        pathname: "/inspection/findings",
        params: {
          inspectionId: inspection?.id,
          propertyId: resolvedPropertyId,
        },
      });
      return;
    }
    if (action.route === "repairs") {
      router.push({
        pathname: "/inspection/repairs",
        params: { propertyId: resolvedPropertyId },
      });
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
          Inspection
        </CustomText>
      </View>

      {!propertyId ? (
        <View className="flex-1 items-center justify-center px-6">
          <CustomText className="text-center text-gray-500 mb-4" size={15}>
            Open inspection from a property to schedule.
          </CustomText>
        </View>
      ) : isLoading ? (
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
          <View className="border border-gray-200 rounded-3xl p-5 mb-6">
            <CustomText className="text-gray-500 mb-2" size={13}>
              Status
            </CustomText>
            <CustomText className="font-bold mb-4" size={24}>
              {inspection?.appointmentStatus || "NotScheduled"}
            </CustomText>
            <CustomText className="text-gray-600 mb-4" size={15}>
              {action.description}
            </CustomText>
            {inspection?.date && (
              <CustomText className="text-gray-500 mb-1" size={14}>
                {moment(inspection.date).format("ddd, MMM D")}
                {inspection.time ? ` · ${inspection.time}` : ""}
              </CustomText>
            )}
            {action.route && (
              <CustomButton className="mt-4" label={action.label} onPress={go} />
            )}
          </View>

          <CustomButton
            className="bg-white border border-gray-200 mb-3"
            textClassName="text-black"
            label="Repair Board"
            onPress={() =>
              router.push({
                pathname: "/inspection/repairs",
                params: { propertyId: resolvedPropertyId },
              })
            }
          />
          {inspection?.id && (
            <CustomButton
              className="bg-white border border-gray-200"
              textClassName="text-black"
              label="Review Findings"
              onPress={() =>
                router.push({
                  pathname: "/inspection/findings",
                  params: {
                    inspectionId: inspection.id,
                    propertyId: resolvedPropertyId,
                  },
                })
              }
            />
          )}
        </ScrollView>
      )}
    </View>
  );
}
