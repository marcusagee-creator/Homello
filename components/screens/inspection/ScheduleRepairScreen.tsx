import React, { useState } from "react";
import { Platform, Pressable, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { router, useLocalSearchParams } from "expo-router";
import { useFormik } from "formik";
import * as Yup from "yup";
import DateTimePicker, {
  DateTimePickerChangeEvent,
} from "@react-native-community/datetimepicker";
import moment from "moment";
import { ChevronLeft } from "lucide-react-native";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import CustomKeyBoardView from "@/components/custom/CustomKeyBoardView";
import useInsets from "@/hooks/useInsets";
import { repairService } from "@/lib/services/repairService";
import Toast from "react-native-toast-message";

export default function ScheduleRepairScreen() {
  const { top, bottom } = useInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [showDatePicker, setShowDatePicker] = useState(Platform.OS === "ios");
  const [showTimePicker, setShowTimePicker] = useState(Platform.OS === "ios");
  const [submitting, setSubmitting] = useState(false);

  const { values, setFieldValue, handleSubmit } = useFormik({
    initialValues: {
      date: new Date(),
      time: new Date(),
      note: "",
    },
    validationSchema: Yup.object({
      date: Yup.date().required(),
      time: Yup.date().required(),
    }),
    onSubmit: async (vals) => {
      if (!id) return;
      try {
        setSubmitting(true);
        await repairService.requestAppointment({
          repairRequestId: id,
          date: vals.date,
          time: moment(vals.time).format("hh:mm A"),
          note: vals.note || undefined,
        });
        Toast.show({
          type: "success",
          text1: "Appointment requested",
          text2: "Waiting for the contractor to accept.",
        });
        router.replace({
          pathname: "/inspection/repairs/[id]/complete",
          params: { id },
        });
      } catch (error: any) {
        Toast.show({
          type: "error",
          text1: "Could not request appointment",
          text2: error?.message || "Please try again",
        });
      } finally {
        setSubmitting(false);
      }
    },
  });

  const onDateChange = (_: DateTimePickerChangeEvent, selected?: Date) => {
    if (Platform.OS === "android") setShowDatePicker(false);
    if (selected) setFieldValue("date", selected);
  };

  const onTimeChange = (_: DateTimePickerChangeEvent, selected?: Date) => {
    if (Platform.OS === "android") setShowTimePicker(false);
    if (selected) setFieldValue("time", selected);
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
          Schedule Repair
        </CustomText>
      </View>

      <CustomKeyBoardView contentContainerStyle={{ padding: 20, paddingBottom: bottom + 120 }}>
        <CustomText className="font-bold mb-2" size={28}>
          Request appointment
        </CustomText>
        <CustomText className="text-gray-500 mb-6" size={15}>
          Status stays Requested until the contractor accepts.
        </CustomText>

        <CustomText className="font-bold mb-2" size={14}>
          Date
        </CustomText>
        {Platform.OS === "android" && (
          <Pressable
            onPress={() => setShowDatePicker(true)}
            className="border border-gray-200 rounded-2xl px-4 py-4 mb-4"
          >
            <CustomText size={16}>{moment(values.date).format("ddd, MMM D")}</CustomText>
          </Pressable>
        )}
        {(showDatePicker || Platform.OS === "ios") && (
          <DateTimePicker
            value={values.date}
            mode="date"
            minimumDate={new Date()}
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={onDateChange}
          />
        )}

        <CustomText className="font-bold mb-2 mt-4" size={14}>
          Time
        </CustomText>
        {Platform.OS === "android" && (
          <Pressable
            onPress={() => setShowTimePicker(true)}
            className="border border-gray-200 rounded-2xl px-4 py-4 mb-4"
          >
            <CustomText size={16}>{moment(values.time).format("hh:mm A")}</CustomText>
          </Pressable>
        )}
        {(showTimePicker || Platform.OS === "ios") && (
          <DateTimePicker
            value={values.time}
            mode="time"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={onTimeChange}
          />
        )}
      </CustomKeyBoardView>

      <View
        style={{ paddingBottom: bottom + 16 }}
        className="absolute bottom-0 left-0 right-0 px-5 pt-3 bg-white border-t border-gray-100"
      >
        <CustomButton
          label="Request Appointment"
          onPress={() => handleSubmit()}
          loading={submitting}
        />
      </View>
    </View>
  );
}
