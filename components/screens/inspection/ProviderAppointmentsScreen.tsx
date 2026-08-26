import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import moment from "moment";
import { ChevronLeft } from "lucide-react-native";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import useInsets from "@/hooks/useInsets";
import { inspectionService } from "@/lib/services/inspectionService";
import { repairService } from "@/lib/services/repairService";
import Toast from "react-native-toast-message";

export default function ProviderAppointmentsScreen() {
  const { top, bottom } = useInsets();
  const [busyId, setBusyId] = useState<string | null>(null);

  const {
    data: inspections = [],
    isLoading: inspLoading,
    refetch: refetchInsp,
    isRefetching: inspRefetching,
  } = useQuery({
    queryKey: ["myInspectorAppointments"],
    queryFn: () => inspectionService.myInspectorAppointments(),
  });

  const {
    data: appointments = [],
    isLoading: apptLoading,
    refetch: refetchAppt,
    isRefetching: apptRefetching,
  } = useQuery({
    queryKey: ["myContractorAppointments"],
    queryFn: () => repairService.myContractorAppointments(),
  });

  const updateInspection = async (id: string, status: string) => {
    try {
      setBusyId(id);
      await inspectionService.updateAppointmentStatus(id, status);
      Toast.show({ type: "success", text1: `Marked ${status}` });
      await refetchInsp();
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: "Update failed",
        text2: error?.message || "Please try again",
      });
    } finally {
      setBusyId(null);
    }
  };

  const updateRepair = async (id: string, status: string) => {
    try {
      setBusyId(id);
      await repairService.updateAppointmentStatus(id, status);
      Toast.show({ type: "success", text1: `Marked ${status}` });
      await refetchAppt();
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: "Update failed",
        text2: error?.message || "Please try again",
      });
    } finally {
      setBusyId(null);
    }
  };

  const loading = inspLoading || apptLoading;
  const refreshing = inspRefetching || apptRefetching;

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
          My Appointments
        </CustomText>
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#000" />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: 20, paddingBottom: bottom + 40 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => Promise.all([refetchInsp(), refetchAppt()])}
            />
          }
        >
          <CustomText className="font-bold mb-3" size={18}>
            Inspections
          </CustomText>
          {inspections.length === 0 ? (
            <CustomText className="text-gray-500 mb-6" size={13}>
              No inspection appointments.
            </CustomText>
          ) : (
            inspections.map((item: any) => (
              <View key={item.id} className="border border-gray-200 rounded-2xl p-4 mb-3">
                <CustomText className="font-bold" size={15}>
                  {item.date ? moment(item.date).format("ddd, MMM D") : "TBD"}
                  {item.time ? ` · ${item.time}` : ""}
                </CustomText>
                <CustomText className="text-gray-500 mt-1" size={13}>
                  {item.appointmentStatus}
                </CustomText>
                <View className="flex-row flex-wrap gap-2 mt-3">
                  {item.appointmentStatus === "Requested" && (
                    <CustomButton
                      className="px-4"
                      label="Accept"
                      loading={busyId === item.id}
                      onPress={() => updateInspection(item.id, "Confirmed")}
                    />
                  )}
                  {item.appointmentStatus === "Confirmed" && (
                    <>
                      <CustomButton
                        className="px-4"
                        label="On My Way"
                        loading={busyId === item.id}
                        onPress={() => updateInspection(item.id, "OnTheWay")}
                      />
                      <CustomButton
                        className="px-4 bg-white border border-gray-200"
                        textClassName="text-black"
                        label="Complete"
                        loading={busyId === item.id}
                        onPress={() => updateInspection(item.id, "Completed")}
                      />
                    </>
                  )}
                  {item.appointmentStatus === "OnTheWay" && (
                    <CustomButton
                      className="px-4"
                      label="Inspection Complete"
                      loading={busyId === item.id}
                      onPress={() => updateInspection(item.id, "Completed")}
                    />
                  )}
                </View>
              </View>
            ))
          )}

          <CustomText className="font-bold mb-3 mt-4" size={18}>
            Repairs
          </CustomText>
          {appointments.length === 0 ? (
            <CustomText className="text-gray-500" size={13}>
              No repair appointments.
            </CustomText>
          ) : (
            appointments.map((item: any) => (
              <View key={item.id} className="border border-gray-200 rounded-2xl p-4 mb-3">
                <CustomText className="font-bold" size={15}>
                  {moment(item.date).format("ddd, MMM D")} · {item.time}
                </CustomText>
                <CustomText className="text-gray-500 mt-1" size={13}>
                  {item.status}
                </CustomText>
                <View className="flex-row flex-wrap gap-2 mt-3">
                  {item.status === "Requested" && (
                    <CustomButton
                      className="px-4"
                      label="Accept"
                      loading={busyId === item.id}
                      onPress={() => updateRepair(item.id, "Confirmed")}
                    />
                  )}
                  {item.status === "Confirmed" && (
                    <CustomButton
                      className="px-4"
                      label="On My Way"
                      loading={busyId === item.id}
                      onPress={() => updateRepair(item.id, "OnTheWay")}
                    />
                  )}
                  {item.status === "OnTheWay" && (
                    <CustomButton
                      className="px-4"
                      label="Arrived"
                      loading={busyId === item.id}
                      onPress={() => updateRepair(item.id, "Arrived")}
                    />
                  )}
                  {item.status === "Arrived" && (
                    <CustomButton
                      className="px-4"
                      label="Work Complete"
                      loading={busyId === item.id}
                      onPress={() => updateRepair(item.id, "WorkComplete")}
                    />
                  )}
                </View>
              </View>
            ))
          )}

          <CustomButton
            className="mt-4 bg-white border border-gray-200"
            textClassName="text-black"
            label="Quote inbox"
            onPress={() => router.push("/inspection/contractor-quotes")}
          />
        </ScrollView>
      )}
    </View>
  );
}
