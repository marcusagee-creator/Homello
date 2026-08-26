import React, { useState, useEffect } from "react";
import {
  View,
  Modal,
  Pressable,
  ScrollView,
  TextInput,
  Alert,
} from "react-native";
import { X } from "lucide-react-native";
import { useFormik } from "formik";
import * as Yup from "yup";
import CustomText from "@/components/text/CustomText";
import CustomInput from "@/components/input/CustomInput";
import CustomButton from "@/components/button/CustomButton";
import useInsets from "@/hooks/useInsets";
import { useAuthStore } from "@/store/useAuthStore";
import { chatService } from "@/lib/services/chatService";
import { useRouter } from "expo-router";
import { useMessaging } from "@/contexts/messaging";

interface ContactAgentModalProps {
  isVisible: boolean;
  onClose: () => void;
  agentName: string;
  agentId?: string | null;
}

const validationSchema = Yup.object().shape({
  name: Yup.string().required("Name is required"),
  phone: Yup.string().required("Phone number is required"),
  email: Yup.string().email("Invalid email").required("Email is required"),
  message: Yup.string().required("Message is required"),
});

const ContactAgentModal: React.FC<ContactAgentModalProps> = ({
  isVisible,
  onClose,
  agentName,
  agentId,
}) => {
  const { bottom } = useInsets();
  const router = useRouter();
  const { sendMessage, joinConversation } = useMessaging();
  const currentUser = useAuthStore((state) => state.user);
  const [isSending, setIsSending] = useState(false);

  const formik = useFormik({
    initialValues: {
      name: "",
      phone: "",
      email: "",
      message: "",
    },
    validationSchema,
    onSubmit: async (values) => {
      if (!agentId) {
        Alert.alert("Error", "Agent information is missing.");
        return;
      }

      setIsSending(true);
      try {
        // 1. Create or get existing conversation
        const conversation = await chatService.createConversation(agentId);

        if (conversation?.id) {
          // 2. Format and send the initial message
          const messageContent = `${values.message.trim()}\n\nName: ${values.name}\nPhone: ${values.phone}\nEmail: ${values.email}`;

          // Join the conversation before sending the message
          joinConversation(conversation.id);

          sendMessage({
            conversationId: conversation.id,
            type: "text",
            text: messageContent,
            tempId: `temp-${Date.now()}`,
          });

          onClose();
          router.push({
            pathname: "/chat-room/[id]",
            params: { id: conversation.id },
          });
        } else {
          throw new Error("Failed to create conversation");
        }
      } catch (error) {
        console.log("Failed to contact agent:", error);
        Alert.alert(
          "Error",
          "Failed to start a conversation with the agent. Please try again later.",
        );
      } finally {
        setIsSending(false);
      }
    },
  });

  useEffect(() => {
    if (isVisible && currentUser) {
      formik.setValues({
        name: `${currentUser.firstName || ""} ${currentUser.lastName || ""}`.trim(),
        phone: currentUser.phone || "",
        email: currentUser.email || "",
        message: "Hi, I am interested in your services. Please contact me.",
      });
    } else if (!isVisible) {
      formik.resetForm();
    }
  }, [isVisible, currentUser]);

  return (
    <>
      <Modal
        visible={isVisible}
        transparent
        animationType="slide"
        onRequestClose={onClose}
      >
        <View className="flex-1  justify-end">
          <Pressable className="flex-1" onPress={onClose} />
          <View
            className="bg-white rounded-t-[32px] px-6 pt-6"
            style={{ paddingBottom: bottom + 24 }}
          >
            <View className="flex-row justify-between items-center mb-6">
              <CustomText className="text-xl font-bold text-black">
                Contact {agentName}
              </CustomText>
              <Pressable
                onPress={onClose}
                className="w-8 h-8 items-center justify-center bg-gray-100 rounded-full"
              >
                <X size={20} color="#000" />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              className="max-h-[80vh]"
            >
              <View className="gap-5">
                <CustomInput
                  label="Name"
                  placeholder="Enter your name"
                  hideIcon
                  value={formik.values.name}
                  onChangeText={formik.handleChange("name")}
                  onBlur={formik.handleBlur("name")}
                  error={formik.touched.name ? formik.errors.name : undefined}
                />
                <CustomInput
                  label="Phone"
                  placeholder="Enter your phone number"
                  type="phone"
                  hideIcon
                  value={formik.values.phone}
                  onChangeText={formik.handleChange("phone")}
                  onBlur={formik.handleBlur("phone")}
                  error={formik.touched.phone ? formik.errors.phone : undefined}
                />
                <CustomInput
                  label="Email"
                  placeholder="Enter your email"
                  type="email"
                  hideIcon
                  value={formik.values.email}
                  onChangeText={formik.handleChange("email")}
                  onBlur={formik.handleBlur("email")}
                  error={formik.touched.email ? formik.errors.email : undefined}
                />
                <View>
                  <CustomText
                    className="text-black tracking-tight font-semibold mb-2"
                    size={14}
                  >
                    Message
                  </CustomText>
                  <View
                    className={`border rounded-[20px] p-4 min-h-[120px] bg-white ${
                      formik.touched.message && formik.errors.message
                        ? "border-red-600"
                        : "border-gray-200"
                    }`}
                  >
                    <TextInput
                      placeholder="Enter your message"
                      multiline
                      numberOfLines={4}
                      textAlignVertical="top"
                      className="flex-1 text-black"
                      value={formik.values.message}
                      onChangeText={formik.handleChange("message")}
                      onBlur={formik.handleBlur("message")}
                    />
                  </View>
                  {formik.touched.message && formik.errors.message && (
                    <CustomText className="mt-2 text-red-500" size="md">
                      {formik.errors.message}
                    </CustomText>
                  )}
                </View>

                <CustomButton
                  label={isSending ? "Connecting..." : "Contact agent"}
                  onPress={() => formik.handleSubmit()}
                  className="mt-2"
                  disabled={isSending}
                />

                <CustomText
                  className="text-gray-400 text-center px-2"
                  size={12}
                >
                  By submitting your information, you agree that the real estate
                  professional identified above may call/text you about your
                  search, which may involve use of automated means and
                  pre-recorded/artificial voices. You don't need to consent as a
                  condition of buying any property, goods or services.
                  Message/data rates may apply.
                </CustomText>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {isVisible && (
        <View className="flex-1 bg-black/50 absolute h-full top-0 w-full left-0 justify-end">
          <Pressable className="flex-1" onPress={onClose} />
        </View>
      )}
    </>
  );
};

export default ContactAgentModal;
