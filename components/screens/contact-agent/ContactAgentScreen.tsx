import React, { useState } from "react";
import { View, ScrollView, TouchableOpacity } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChevronLeft } from "lucide-react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useQuery } from "@tanstack/react-query";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import CustomInput from "@/components/input/CustomInput";
import CustomKeyBoardView from "@/components/custom/CustomKeyBoardView";
import Toast from "react-native-toast-message";
import { useAuthStore } from "@/store";
import { contactAgentService } from "@/lib/services/contactAgentService";
import { clientAgentService } from "@/lib/services/clientAgentService";
import CustomTextArea from "@/components/input/CustomTextArea";

const validationSchema = Yup.object().shape({
  message: Yup.string().required("Message is required"),
  name: Yup.string().required("First & last Name is required"),
  email: Yup.string().email("Invalid email").required("Email is required"),
  phone: Yup.string().required("Phone number is required"),
});

const ContactAgentScreen = () => {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const user = useAuthStore().user;
  const params = useLocalSearchParams<{
    id?: string;
    isMls?: string;
    agentName?: string;
    propertyAddress?: string;
    mode?: string;
    listAgentName?: string;
  }>();

  const propertyId = params.id;
  const isMls = params.isMls === "true";
  const isListingAgentMode = params.mode === "listing";
  const agentName = isListingAgentMode
    ? params.listAgentName || params.agentName || "Listing Agent"
    : params.agentName || "Your Agent";
  const propertyAddress = Array.isArray(params.propertyAddress)
    ? params.propertyAddress[0]
    : params.propertyAddress;
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: assignedAgentInfo } = useQuery({
    queryKey: ["myAssignedAgent", user?.id, "contact"],
    queryFn: () => clientAgentService.getMyAssignedAgent(),
    enabled: !!user?.id && !isListingAgentMode,
  });

  const userName = user
    ? `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim()
    : "";

  const initialMessage = propertyAddress
    ? `Hi, I am interested in the property at ${propertyAddress}. Please contact me.`
    : "Hi, I am interested in this property. Please contact me.";

  const formik = useFormik({
    initialValues: {
      message: initialMessage,
      name: userName,
      email: user?.email || "",
      phone: user?.phone || "",
    },
    enableReinitialize: true,
    validationSchema,
    onSubmit: async (values) => {
      if (!propertyId) {
        Toast.show({
          type: "error",
          text1: "Property missing",
          text2: "Please go back and try again.",
        });
        return;
      }

      if (!user?.id) {
        Toast.show({
          type: "error",
          text1: "Sign in required",
          text2: "Please sign in to contact the agent.",
        });
        return;
      }

      setIsSubmitting(true);
      try {
        const payload = {
          propertyId,
          isMls,
          name: values.name.trim(),
          email: values.email.trim(),
          phone: values.phone.trim(),
          message: values.message.trim(),
        };

        const result = isListingAgentMode
          ? await contactAgentService.contactListingAgent(payload)
          : await contactAgentService.contactAgent(payload);

        if (!result?.success) {
          throw new Error("Failed to send your message");
        }

        const displayAgent =
          result.routedAgentName ||
          (assignedAgentInfo
            ? `${assignedAgentInfo.agent.firstName ?? ""} ${assignedAgentInfo.agent.lastName ?? ""}`.trim()
            : agentName);

        Toast.show({
          type: "success",
          text1: "Message sent",
          text2: result.messageSentInApp
            ? `Your inquiry was sent to ${displayAgent} in Homello chat.`
            : `Your inquiry was emailed to ${displayAgent}.`,
        });

        if (result.conversationId) {
          router.replace({
            pathname: "/chat-room/[id]",
            params: { id: result.conversationId },
          });
        } else {
          router.back();
        }
      } catch (error: any) {
        console.log(error);
        const message = error?.message || "";
        if (message.includes("NO_ELIGIBLE_AGENTS")) {
          Toast.show({
            type: "info",
            text1: "Choose an agent",
            text2: "No partner agents are available in this area. Please select an agent.",
          });
          router.replace("/agents/select-agent");
          return;
        }
        Toast.show({
          type: "error",
          text1: "Request failed",
          text2:
            message ||
            "Something went wrong while contacting the agent.",
        });
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  return (
    <View style={{ paddingTop: insets.top + 12 }} className="flex-1 bg-white">
      <View className="flex-row items-center px-4 py-b gap-3">
        <TouchableOpacity
          onPress={() => router.back()}
          className="w-10 h-10 border border-[#0000001A] rounded-full items-center justify-center"
        >
          <ChevronLeft size={24} color="#1E1E1E" />
        </TouchableOpacity>
        <CustomText className="font-semibold" size={18}>
          {isListingAgentMode ? "Contact Listing Agent" : `Contact ${agentName}`}
        </CustomText>
      </View>

      {!isListingAgentMode && assignedAgentInfo ? (
        <View className="mx-4 mb-2 px-4 py-3 bg-[#0038FF08] border border-[#0038FF3D] rounded-[12px]">
          <CustomText className="text-primary" size={12}>
            This message will go to your assigned agent, not the listing agent.
          </CustomText>
        </View>
      ) : null}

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
          <CustomTextArea
            label="Message"
            placeholder="Enter your message"
            numberOfLines={4}
            inputContainerClassName="min-h-[120px]"
            value={formik.values.message}
            onChangeText={formik.handleChange("message")}
            onBlur={formik.handleBlur("message")}
            error={
              formik.touched.message && formik.errors.message
                ? formik.errors.message
                : undefined
            }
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
            <View className="w-6 h-6 rounded-full border-[2px] border-[#0038FF] items-center justify-center mr-2">
              <CustomText className="text-primary font-bold" size={14}>
                !
              </CustomText>
            </View>
            <CustomText className="text-primary flex-1" size={12}>
              By contacting this property you agree to our terms of use
            </CustomText>
          </View>
        </ScrollView>

        <View
          style={{ paddingBottom: insets.bottom + 20 }}
          className="absolute bottom-0 left-0 right-0 px-5 bg-white pt-4 border-t border-[#0000000D]"
        >
          <CustomButton
            label={isSubmitting ? "Sending..." : "Send message"}
            disabled={isSubmitting}
            onPress={() => formik.handleSubmit()}
            className="mb-0"
          />
        </View>
      </CustomKeyBoardView>
    </View>
  );
};

export default ContactAgentScreen;
