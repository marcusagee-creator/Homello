import React, { useState } from "react";
import { View, Pressable, TextInput, Platform } from "react-native";
import { StatusBar } from "expo-status-bar";
import { router, useLocalSearchParams } from "expo-router";
import { useFormik } from "formik";
import * as Yup from "yup";
import Toast from "react-native-toast-message";
import BackIcon from "@/assets/icons/BackIcon";
import CustomButton from "@/components/button/CustomButton";
import CustomKeyBoardView from "@/components/custom/CustomKeyBoardView";
import CustomText from "@/components/text/CustomText";
import useInsets from "@/hooks/useInsets";
import useScreenSize from "@/hooks/useScreenSize";
import { useQuery } from "@tanstack/react-query";
import { propertyService } from "@/lib/services/propertyService";
import ListingImageHero from "../listing/components/ListingImageHero";
import ListingDetailsHeroSkeleton from "@/components/screens/listing/components/skeletom/ListingDetailsHeroSkeleton";
import ListingInfoSkeleton from "@/components/screens/listing/components/skeletom/ListingInfoSkeleton";
import DateTimePicker, {
  DateTimePickerChangeEvent,
} from "@react-native-community/datetimepicker";
import moment from "moment";
import { Calendar, DateObject } from "@/lib/vendor/Calendars";

import { useTourStore } from "@/store/useTourStore";

export default function BookTourScreen() {
  const { top, bottom } = useInsets();
  const { hp } = useScreenSize();
  const params = useLocalSearchParams<{ id: string; isMls?: string }>();
  const id = params.id ? (params.id as string) : undefined;
  const isMls = params.isMls === "true";
  const heroHeight = hp(30);

  const { setDate, setTime, setPropertyId } = useTourStore();

  const [showDatePicker, setShowDatePicker] = useState(Platform.OS === "ios");
  const [showTimePicker, setShowTimePicker] = useState(Platform.OS === "ios");

  const { data: listing, isLoading } = useQuery({
    queryKey: ["property", id, isMls],
    queryFn: async () => {
      const result = await propertyService.getById(id as string, isMls);
      const data = result.item;
      if (!data) return null;
      const photos = (data.photos ?? []).filter(Boolean);
      const imageUrl = photos[0] ?? null;
      const cityParts = [
        data.address?.city ?? "",
        data.address?.state ?? "",
      ].filter(Boolean);
      const city = cityParts.join(", ");

      return {
        id: data.id ?? "",
        price: data.price ?? 0,
        address: data.address?.streetAddress ?? "",
        city,
        beds: data.noOfBedrooms ?? 0,
        baths:
          (data.noOfFullBathRooms ?? 0) +
          (data.noOf12BathRooms ?? 0),
        sqft: data.livingArea ?? 0,
        yearBuilt: data.yearBuilt ?? undefined,
        image: imageUrl,
        description: data.description ?? undefined,
        images: photos,
      };
    },
  });

  const { values, setFieldValue, handleSubmit, isSubmitting } = useFormik({
    initialValues: {
      date: new Date(),
      time: new Date(),
      note: "",
    },
    validationSchema: Yup.object({
      date: Yup.date().required("Date is required"),
      time: Yup.date().required("Time is required"),
    }),
    onSubmit: async (values) => {
      if (!id) {
        Toast.show({
          type: "error",
          text1: "Property ID not found",
        });
        return;
      }

      try {
        setPropertyId(id);
        setDate(values.date);
        setTime(moment(values.time).format("hh:mm A"));

        router.push("/tour/request-tour");
      } catch (error: any) {
        Toast.show({
          type: "error",
          text1: "Navigation failed",
          text2: error.message || "Something went wrong",
        });
      }
    },
  });

  const onDateChange = (
    event: DateTimePickerChangeEvent,
    selectedDate: Date,
  ) => {
    if (Platform.OS === "android") {
      setShowDatePicker(false);
    }
    if (selectedDate) {
      setFieldValue("date", selectedDate);
    }
  };

  const onTimeChange = (
    event: DateTimePickerChangeEvent,
    selectedTime: Date,
  ) => {
    if (Platform.OS === "android") {
      setShowTimePicker(false);
    }
    if (selectedTime) {
      setFieldValue("time", selectedTime);
    }
  };

  const onDateDismiss = () => {
    if (Platform.OS === "android") {
      setShowDatePicker(false);
    }
  };

  const onTimeDismiss = () => {
    if (Platform.OS === "android") {
      setShowTimePicker(false);
    }
  };

  if (isLoading) {
    return (
      <View className="flex-1 bg-white">
        <StatusBar style="dark" />
        <View>
          <ListingDetailsHeroSkeleton
            height={heroHeight}
            topPadding={top + hp(1.5)}
          />
          <ListingInfoSkeleton />
        </View>
      </View>
    );
  }

  const address = [listing?.address, listing?.city].filter(Boolean).join(", ");
  const carouselImages = listing?.images ?? [];

  return (
    <View className="flex-1 bg-white">
      <StatusBar style="dark" />

      <View
        style={{ paddingTop: top + 10 }}
        className="px-5 flex-row pb-4 items-center bg-white"
      >
        <Pressable
          className="w-12 h-12 rounded-full bg-white border border-black/10 items-center justify-center"
          onPress={() => router.back()}
        >
          <BackIcon />
        </Pressable>
        <CustomText size={16} className="font-semibold text-black ml-4">
          Book a tour
        </CustomText>
      </View>

      <CustomKeyBoardView className="flex-1">
        <View>
          <ListingImageHero
            images={carouselImages}
            height={heroHeight}
            badgeLabel="In-person"
          />
        </View>

        <View className="px-5 mt-6">
          <CustomText size={32} className="font-bold text-black">
            ${listing?.price?.toLocaleString() ?? "0"}
          </CustomText>
          <CustomText size={15} className="text-black/50 mt-1">
            {address || "Property address not available"}
          </CustomText>
        </View>

        <View className="px-5 mt-8">
          <CustomText size={16} className="font-bold text-black mb-4">
            Select Date
          </CustomText>
          {Platform.OS === "android" && (
            <Pressable
              onPress={() => setShowDatePicker(true)}
              className="p-4 border border-black/10 rounded-xl bg-gray-50 mb-4"
            >
              <CustomText>
                {moment(values.date).format("MMMM DD, YYYY")}
              </CustomText>
            </Pressable>
          )}
          {showDatePicker && (
            <View className="border border-black/10 rounded-[12px] overflow-hidden bg-white">
              <Calendar
                initialDate={moment(values.date).format("YYYY-MM-DD")}
                minDate={moment().format("YYYY-MM-DD")}
                onDayPress={(d: DateObject) => {
                  const selected = new Date(d.dateString);
                  setFieldValue("date", selected);
                  if (Platform.OS === "android") setShowDatePicker(false);
                }}
                markingType="custom"
                markedDates={{
                  [moment(values.date).format("YYYY-MM-DD")]: {
                    customStyles: {
                      container: {
                        backgroundColor: "#111827",
                        borderRadius: 10,
                      },
                      text: {
                        color: "#FFFFFF",
                        fontWeight: "600",
                      },
                    },
                  },
                }}
                theme={{
                  calendarBackground: "#FFFFFF",
                  textSectionTitleColor: "#6B7280",
                  dayTextColor: "#111827",
                  todayTextColor: "#111827",
                  monthTextColor: "#111827",
                  arrowColor: "#111827",
                }}
              />
            </View>
          )}
        </View>

        <View className="px-5 mt-8">
          <CustomText size={16} className="font-bold text-black mb-4">
            Select Time
          </CustomText>
          {Platform.OS === "android" && (
            <Pressable
              onPress={() => setShowTimePicker(true)}
              className="p-4 border border-black/10 rounded-xl bg-gray-50"
            >
              <CustomText>{moment(values.time).format("hh:mm A")}</CustomText>
            </Pressable>
          )}
          {showTimePicker && (
            <View className=" border-black/10 rounded-[32px] overflow-hidden bg-[#E2E5EA]  max-w-[80%] mx-auto">
              <DateTimePicker
                value={values.time}
                mode="time"
                minuteInterval={15}
                display={Platform.OS === "ios" ? "spinner" : "default"}
                onValueChange={onTimeChange}
                onDismiss={onTimeDismiss}
                themeVariant="light"
                accentColor="#000000"
                textColor="#000000"
              />
            </View>
          )}
        </View>



        <View style={{ paddingBottom: bottom + 24 }} className="px-5 mt-10">
          <CustomButton
            label={isSubmitting ? "Scheduling..." : "Continue"}
            disabled={isSubmitting}
            onPress={() => handleSubmit()}
          />
        </View>
      </CustomKeyBoardView>
    </View>
  );
}
