import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  TextInput,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { router, useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import moment from "moment";
import { ChevronLeft } from "lucide-react-native";
import * as DocumentPicker from "expo-document-picker";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import useInsets from "@/hooks/useInsets";
import { repairService } from "@/lib/services/repairService";
import { inspectionService } from "@/lib/services/inspectionService";
import Toast from "react-native-toast-message";

export default function RepairCompleteScreen() {
  const { top, bottom } = useInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const {
    data: repair,
    isLoading,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: ["repairRequest", id],
    queryFn: () => repairService.getRepairRequest(id as string),
    enabled: !!id,
  });

  const { data: appointment, refetch: refetchAppt } = useQuery({
    queryKey: ["repairAppointment", id],
    queryFn: () => repairService.getAppointment(id as string),
    enabled: !!id,
  });

  const refresh = async () => {
    await Promise.all([refetch(), refetchAppt()]);
  };

  const uploadProof = async () => {
    if (!id) return;
    try {
      const result = await DocumentPicker.getDocumentAsync({
        multiple: true,
        copyToCacheDirectory: true,
      });
      if (result.canceled) return;
      setSubmitting(true);
      const docs = [];
      for (const file of result.assets) {
        const uploaded = await inspectionService.uploadDocument(
          file.uri,
          file.name || "proof",
        );
        if (uploaded) {
          docs.push({ ...uploaded, kind: "invoice" });
        }
      }
      if (docs.length === 0) {
        Toast.show({ type: "error", text1: "Upload failed" });
        return;
      }
      await repairService.uploadProof(id, docs, notes || undefined);
      Toast.show({ type: "success", text1: "Proof uploaded" });
      await refresh();
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: "Could not upload proof",
        text2: error?.message || "Please try again",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const confirmComplete = async () => {
    if (!id) return;
    Alert.alert(
      "Confirm Complete",
      "Mark this repair as complete after reviewing invoice and photos?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm",
          onPress: async () => {
            try {
              setSubmitting(true);
              await repairService.confirmComplete(id);
              Toast.show({
                type: "success",
                text1: "Repair confirmed complete",
              });
              await refresh();
            } catch (error: any) {
              Toast.show({
                type: "error",
                text1: "Could not confirm",
                text2: error?.message || "Please try again",
              });
            } finally {
              setSubmitting(false);
            }
          },
        },
      ],
    );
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
          Repair Status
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
            <RefreshControl refreshing={isRefetching} onRefresh={refresh} />
          }
        >
          <CustomText className="font-bold mb-2" size={28}>
            {repair?.trade || "Repair"}
          </CustomText>
          <CustomText className="text-gray-500 mb-6" size={15}>
            Status: {repair?.status || "—"}
          </CustomText>

          {appointment && (
            <View className="border border-gray-200 rounded-2xl p-4 mb-6">
              <CustomText className="font-bold mb-2" size={16}>
                Appointment
              </CustomText>
              <CustomText className="text-gray-600" size={14}>
                {moment(appointment.date).format("ddd, MMM D")} · {appointment.time}
              </CustomText>
              <CustomText className="text-gray-500 mt-1" size={13}>
                {appointment.status}
              </CustomText>
            </View>
          )}

          {(repair?.proofDocuments || []).length > 0 && (
            <View className="mb-6">
              <CustomText className="font-bold mb-2" size={16}>
                Proof
              </CustomText>
              {(repair?.proofDocuments || []).map((doc: any, idx: number) => (
                <CustomText key={`${doc.publicId}-${idx}`} className="text-gray-600 mb-1" size={13}>
                  {doc.kind || "file"} · {doc.url?.slice(0, 48)}…
                </CustomText>
              ))}
            </View>
          )}

          {repair?.status !== "Complete" && (
            <>
              <CustomText className="font-bold mb-2" size={14}>
                Notes
              </CustomText>
              <TextInput
                value={notes}
                onChangeText={setNotes}
                placeholder="Optional notes for the record"
                className="border border-gray-200 rounded-2xl px-4 py-4 mb-4 min-h-[80px]"
                multiline
                textAlignVertical="top"
              />
              <CustomButton
                className="mb-3 bg-white border border-gray-200"
                textClassName="text-black"
                label="Upload invoice / photos"
                onPress={uploadProof}
                loading={submitting}
              />
              {(repair?.status === "AwaitingClientConfirm" ||
                (repair?.proofDocuments || []).length > 0) && (
                <CustomButton
                  label="Confirm Complete"
                  onPress={confirmComplete}
                  loading={submitting}
                />
              )}
            </>
          )}

          {repair?.status === "Complete" && (
            <CustomText className="text-gray-600" size={15}>
              This repair is complete. You can review the invoice anytime from the board.
            </CustomText>
          )}
        </ScrollView>
      )}
    </View>
  );
}
