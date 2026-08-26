import React, { useState } from "react";
import { Pressable, TextInput, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { router, useLocalSearchParams } from "expo-router";
import moment from "moment";
import { ChevronLeft } from "lucide-react-native";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import CustomKeyBoardView from "@/components/custom/CustomKeyBoardView";
import useInsets from "@/hooks/useInsets";
import { useInspectionStore } from "@/store/useInspectionStore";
import { inspectionService } from "@/lib/services/inspectionService";
import Toast from "react-native-toast-message";

export default function ConfirmInspectionScreen() {
  const { top, bottom } = useInsets();
  const params = useLocalSearchParams<{ propertyId?: string }>();
  const store = useInspectionStore();
  const [loading, setLoading] = useState(false);

  const propertyId = store.propertyId || params.propertyId;

  const handleConfirm = async () => {
    if (!propertyId || !store.inspectorId || !store.selectedDate || !store.selectedTime) {
      Toast.show({
        type: "error",
        text1: "Missing details",
        text2: "Property, inspector, date, and time are required.",
      });
      return;
    }

    try {
      setLoading(true);
      const estimated = store.estimatedPrice
        ? Number(store.estimatedPrice.replace(/[^0-9.]/g, ""))
        : undefined;
      await inspectionService.scheduleInspection({
        propertyId,
        inspectorId: store.inspectorId,
        date: store.selectedDate,
        time: store.selectedTime,
        estimatedPrice: Number.isFinite(estimated) ? estimated : undefined,
        contactNote: store.contactNote || undefined,
      });
      store.reset();
      Toast.show({
        type: "success",
        text1: "Inspection requested",
        text2: "Waiting for the inspector to accept.",
      });
      router.replace({
        pathname: "/inspection",
        params: { propertyId },
      });
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: "Could not schedule",
        text2: error?.message || "Please try again",
      });
    } finally {
      setLoading(false);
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
          Confirm
        </CustomText>
      </View>

      <CustomKeyBoardView contentContainerStyle={{ padding: 20, paddingBottom: bottom + 120 }}>
        <CustomText className="font-bold mb-6" size={28}>
          Review request
        </CustomText>

        <View className="border border-gray-200 rounded-2xl p-4 gap-3 mb-6">
          <Row label="Inspector" value={store.inspectorName || "—"} />
          <Row
            label="Date"
            value={
              store.selectedDate
                ? moment(store.selectedDate).format("ddd, MMM D")
                : "—"
            }
          />
          <Row label="Time" value={store.selectedTime || "—"} />
          <Row label="Status after send" value="Requested (awaiting accept)" />
        </View>

        <CustomText className="font-bold mb-2" size={14}>
          Estimated price (optional)
        </CustomText>
        <TextInput
          value={store.estimatedPrice}
          onChangeText={store.setEstimatedPrice}
          keyboardType="decimal-pad"
          placeholder="$350"
          className="border border-gray-200 rounded-2xl px-4 py-4 mb-4 text-base"
        />

        <CustomText className="font-bold mb-2" size={14}>
          Contact note (optional)
        </CustomText>
        <TextInput
          value={store.contactNote}
          onChangeText={store.setContactNote}
          placeholder="Gate code, preferred entrance..."
          multiline
          className="border border-gray-200 rounded-2xl px-4 py-4 min-h-[100px] text-base"
          textAlignVertical="top"
        />
      </CustomKeyBoardView>

      <View
        style={{ paddingBottom: bottom + 16 }}
        className="absolute bottom-0 left-0 right-0 px-5 pt-3 bg-white border-t border-gray-100"
      >
        <CustomButton
          label="Request Appointment"
          onPress={handleConfirm}
          loading={loading}
        />
      </View>
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row justify-between gap-4">
      <CustomText className="text-gray-500" size={14}>
        {label}
      </CustomText>
      <CustomText className="font-medium text-right flex-1" size={14}>
        {value}
      </CustomText>
    </View>
  );
}
