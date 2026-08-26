import React, { useState } from "react";
import { View, ScrollView, TouchableOpacity } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChevronLeft } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useFormik } from "formik";
import * as Yup from "yup";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import CustomInput from "@/components/input/CustomInput";
import CustomKeyBoardView from "@/components/custom/CustomKeyBoardView";
import { useTourStore } from "@/store/useTourStore";
import { cn } from "@/utils/cn";
import { tourService } from "@/lib/services/tourService";
import { clientAgentService } from "@/lib/services/clientAgentService";
import Toast from "react-native-toast-message";
import { useAuthStore } from "@/store";
import { useQuery } from "@tanstack/react-query";

const validationSchema = Yup.object().shape({
  message: Yup.string().required("Message is required"),
  name: Yup.string().required("First & last Name is required"),
  email: Yup.string().email("Invalid email").required("Email is required"),
  phone: Yup.string().required("Phone number is required"),
});

const RequestTourScreen = () => {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const user = useAuthStore().user;

  const {
    setContactInfo,
    name,
    email,
    phone,
    propertyId,
    selectedDate,
    selectedTime,
    reset,
  } = useTourStore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: assignedAgentInfo } = useQuery({
    queryKey: ["myAssignedAgent", user?.id, "tour"],
    queryFn: () => clientAgentService.getMyAssignedAgent(),
    enabled: !!user?.id,
  });

  const assignedAgentName = assignedAgentInfo
    ? `${assignedAgentInfo.agent.firstName ?? ""} ${assignedAgentInfo.agent.lastName ?? ""}`.trim()
    : null;

  const userName = user
    ? `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim()
    : "";

  const formik = useFormik({
    initialValues: {
      message: "I would like to schedule a tour with you",
      name: userName || name,
      email: user?.email || email,
      phone: user?.phone || phone,
    },
    enableReinitialize: true,
    validationSchema: validationSchema,
    onSubmit: async (values) => {
      if (!propertyId || !selectedDate || !selectedTime || !user?.id) {
        Toast.show({
          type: "error",
          text1: "Tour information missing",
          text2: !user?.id
            ? "Please sign in to request a tour."
            : "Please go back and select a date and time.",
        });
        return;
      }

      setIsSubmitting(true);
      try {
        setContactInfo(values);

        await tourService.scheduleTour({
          propertyId,
          date: selectedDate,
          time: selectedTime,
          note: values.message,
          requesterId: user.id,
        });

        Toast.show({
          type: "success",
          text1: "Tour requested",
          text2: assignedAgentName
            ? `Your tour request was sent to ${assignedAgentName}.`
            : "Your tour request has been sent to your agent.",
        });

        reset();
        router.replace("/(tabs)");
      } catch (error: any) {
        console.log(error);
        const message = error?.message || "";
        if (message.includes("NO_ELIGIBLE_AGENTS")) {
          Toast.show({
            type: "info",
            text1: "Choose an agent",
            text2: "Please select an agent before requesting a tour.",
          });
          router.replace("/agents/select-agent");
          return;
        }
        Toast.show({
          type: "error",
          text1: "Request failed",
          text2: message || "Something went wrong",
        });
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  return (
    <View style={{ paddingTop: insets.top + 12 }} className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center px-4 py-b gap-3">
        <TouchableOpacity
          onPress={() => router.back()}
          className="w-10 h-10 border border-[#0000001A] rounded-full items-center justify-center"
        >
          <ChevronLeft size={24} color="#1E1E1E" />
        </TouchableOpacity>
        <CustomText className="font-semibold" size={18}>
          Request a tour{assignedAgentName ? ` with ${assignedAgentName}` : ""}
        </CustomText>
      </View>

      <CustomKeyBoardView className="flex-1">
        <ScrollView
          contentContainerStyle={{
            paddingBottom: insets.bottom + 120,
            paddingTop: 31,
          }}
          showsVerticalScrollIndicator={false}
          className="px-4"
        >
          <View className="gap-4">
            <CustomInput
              label="Message"
              multiline
              numberOfLines={4}
              value={formik.values.message}
              onChangeText={formik.handleChange("message")}
              onBlur={formik.handleBlur("message")}
              error={formik.touched.message ? formik.errors.message : undefined}
              inputContainerClassName="h-[120px] items-start pt-4 rounded-[12px]"
              hideIcon
            />

            <CustomInput
              label="First & last Name*"
              value={formik.values.name}
              onChangeText={formik.handleChange("name")}
              onBlur={formik.handleBlur("name")}
              error={formik.touched.name ? formik.errors.name : undefined}
              placeholder="Adrian Melony"
              inputContainerClassName="rounded-[12px]"
              hideIcon
            />

            <CustomInput
              label="Email"
              type="email"
              value={formik.values.email}
              onChangeText={formik.handleChange("email")}
              onBlur={formik.handleBlur("email")}
              error={formik.touched.email ? formik.errors.email : undefined}
              placeholder="yourmail@yourdomain.com"
              inputContainerClassName="rounded-[12px]"
              hideIcon
            />

            <CustomInput
              label="Phone Number"
              type="phone"
              value={formik.values.phone}
              onChangeText={formik.handleChange("phone")}
              onBlur={formik.handleBlur("phone")}
              error={formik.touched.phone ? formik.errors.phone : undefined}
              placeholder="+19137338837"
              inputContainerClassName="rounded-[12px]"
              hideIcon
            />
          </View>

          <View className="mt-8 bg-[#0038FF08] border border-[#0038FF3D] rounded-[12px] p-5 flex-row items-center">
            <View className="w-6 h-6 rounded-full  border-[2px] border-[#0038FF] items-center justify-center mr-2">
              <CustomText className="text-primary font-bold" size={14}>
                !
              </CustomText>
            </View>
            <CustomText className="text-primary flex-1" size={12}>
              By contacting this property you agree to our terms of use
            </CustomText>
          </View>
        </ScrollView>

        {/* Action Button */}
        <View
          style={{ paddingBottom: insets.bottom + 20 }}
          className="absolute bottom-0 left-0 right-0 px-5 bg-white pt-4 border-t border-[#0000000D]"
        >
          <CustomButton
            label={isSubmitting ? "Sending..." : "Send tour request"}
            disabled={isSubmitting}
            onPress={() => formik.handleSubmit()}
            className="mb-0 "
          />
        </View>
      </CustomKeyBoardView>
    </View>
  );
};

export default RequestTourScreen;
