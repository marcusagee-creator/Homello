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
import { useInspectionStore } from "@/store/useInspectionStore";
import Toast from "react-native-toast-message";

export default function InspectionTimeScreen() {
  const { top, bottom } = useInsets();
  const params = useLocalSearchParams<{ propertyId?: string }>();
  const storePropertyId = useInspectionStore((s) => s.propertyId);
  const propertyId = params.propertyId || storePropertyId || undefined;
  const setDate = useInspectionStore((s) => s.setDate);
  const setTime = useInspectionStore((s) => s.setTime);
  const [showDatePicker, setShowDatePicker] = useState(Platform.OS === "ios");
  const [showTimePicker, setShowTimePicker] = useState(Platform.OS === "ios");

  const { values, setFieldValue, handleSubmit } = useFormik({
    initialValues: {
      date: new Date(),
      time: new Date(),
    },
    validationSchema: Yup.object({
      date: Yup.date().required(),
      time: Yup.date().required(),
    }),
    onSubmit: (vals) => {
      setDate(vals.date);
      setTime(moment(vals.time).format("hh:mm A"));
      router.push({
        pathname: "/inspection/confirm",
        params: { propertyId },
      });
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
          Choose time
        </CustomText>
      </View>

      <CustomKeyBoardView contentContainerStyle={{ padding: 20, paddingBottom: bottom + 100 }}>
        <CustomText className="font-bold mb-2" size={28}>
          Pick a window
        </CustomText>
        <CustomText className="text-gray-500 mb-6" size={15}>
          Requested times are not confirmed until the inspector accepts.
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
            display={Platform.OS === "ios" ? "spinner" : "default"}
            minimumDate={new Date()}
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
          label="Continue"
          onPress={() => {
            if (!useInspectionStore.getState().inspectorId) {
              Toast.show({ type: "error", text1: "Select an inspector first" });
              router.replace({
                pathname: "/inspection/schedule",
                params: { propertyId },
              });
              return;
            }
            if (!propertyId) {
              Toast.show({ type: "error", text1: "Missing property" });
              return;
            }
            handleSubmit();
          }}
        />
      </View>
    </View>
  );
}
