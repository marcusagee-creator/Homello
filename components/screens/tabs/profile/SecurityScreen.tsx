import React, { useState } from "react";
import { View, Pressable } from "react-native";
import { ChevronLeft, Eye, EyeOff, Lock } from "lucide-react-native";
import { router } from "expo-router";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import CustomInput from "@/components/input/CustomInput";
import CustomKeyBoardView from "@/components/custom/CustomKeyBoardView";
import { useAuthStore } from "@/store";
import { useMutation } from "@tanstack/react-query";
import client from "@/lib/ApolloClient";
import {
  setPasswordMutation,
  updatePasswordMutation,
} from "@/lib/graphql/onboardingMutations";
import Toast from "react-native-toast-message";
import { User } from "@/lib/graphql/graphql.schema";
import { useFormik } from "formik";
import * as Yup from "yup";
import useInsets from "@/hooks/useInsets";

const SecurityScreen = () => {
  const user = useAuthStore((s) => s.user) as User | null;
  const setAuth = useAuthStore((s) => s.setAuth);
  const token = useAuthStore((s) => s.token);
  const { top } = useInsets();

  const hasPassword = user?.hasPassword;

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const validationSchema = Yup.object().shape({
    currentPassword: hasPassword
      ? Yup.string().required("Current password is required")
      : Yup.string().optional(),
    newPassword: Yup.string()
      .min(8, "Password must be at least 8 characters")
      .required("New password is required"),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref("newPassword")], "Passwords must match")
      .required("Confirm password is required"),
  });

  const { mutate: handleSetPassword, isPending: isSettingPassword } =
    useMutation({
      mutationFn: async (values: any) => {
        const result: any = await client.mutate({
          mutation: setPasswordMutation,
          variables: {
            input: {
              password: values.newPassword,
              confirmPassword: values.confirmPassword,
            },
          },
        });
        if (result.errors) {
          throw new Error(result.errors[0].message);
        }
        return result.data.setPassword;
      },
      onSuccess: (data) => {
        if (data.success) {
          Toast.show({
            type: "success",
            text1: "Success",
            text2: "Password set successfully",
          });
          if (data.user) {
            setAuth(token!, data.user, true);
          }
          router.back();
        } else {
          Toast.show({
            type: "error",
            text1: "Error",
            text2: data.message || "Failed to set password",
          });
        }
      },
      onError: (error: any) => {
        Toast.show({
          type: "error",
          text1: "Error",
          text2: error.message,
        });
      },
    });

  const { mutate: handleUpdatePassword, isPending: isUpdatingPassword } =
    useMutation({
      mutationFn: async (values: any) => {
        const result: any = await client.mutate({
          mutation: updatePasswordMutation,
          variables: {
            input: {
              oldPassword: values.currentPassword,
              newPassword: values.newPassword,
              confirmPassword: values.confirmPassword,
            },
          },
        });
        if (result.errors) {
          throw new Error(result.errors[0].message);
        }
        return result.data.updatePassword;
      },
      onSuccess: (data) => {
        if (data.success) {
          Toast.show({
            type: "success",
            text1: "Success",
            text2: "Password updated successfully",
          });
          if (data.user) {
            setAuth(token!, data.user, true);
          }
          router.back();
        } else {
          Toast.show({
            type: "error",
            text1: "Error",
            text2: data.message || "Failed to update password",
          });
        }
      },
      onError: (error: any) => {
        Toast.show({
          type: "error",
          text1: "Error",
          text2: error.message,
        });
      },
    });

  const formik = useFormik({
    initialValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
    validationSchema,
    onSubmit: (values) => {
      if (hasPassword) {
        handleUpdatePassword(values);
      } else {
        handleSetPassword(values);
      }
    },
  });

  const isPending = isSettingPassword || isUpdatingPassword;

  return (
    <View style={{ paddingTop: top }} className="flex-1 bg-white">
      <View className="px-6 py-4 flex-row items-center border-b border-gray-100">
        <Pressable onPress={() => router.back()} className="p-2 -ml-2">
          <ChevronLeft size={24} color="#111827" />
        </Pressable>
        <CustomText size="xl" className="font-bold ml-2">
          Security & Password
        </CustomText>
      </View>

      <CustomKeyBoardView contentClassName="px-6 pt-6 pb-10">
        <View className="items-center mb-8">
          <View className="w-20 h-20 bg-blue-50 rounded-full items-center justify-center mb-4">
            <Lock size={40} color="#0039FF" />
          </View>
          <CustomText className="text-gray-500 text-center">
            {hasPassword
              ? "Update your password to keep your account secure."
              : "Set a password for your account so you can log in manually next time."}
          </CustomText>
        </View>

        <View className="gap-5">
          {hasPassword && (
            <CustomInput
              label="Current Password"
              type="password"
              placeholder="Enter current password"
              value={formik.values.currentPassword}
              onChangeText={formik.handleChange("currentPassword")}
              onBlur={formik.handleBlur("currentPassword")}
              error={
                formik.touched.currentPassword
                  ? formik.errors.currentPassword
                  : ""
              }
              secureTextEntry={!showCurrentPassword}
              rightIcon={
                <Pressable
                  onPress={() => setShowCurrentPassword(!showCurrentPassword)}
                >
                  {showCurrentPassword ? (
                    <EyeOff size={20} color="#9CA3AF" />
                  ) : (
                    <Eye size={20} color="#9CA3AF" />
                  )}
                </Pressable>
              }
              hideIcon
            />
          )}

          <CustomInput
            label={hasPassword ? "New Password" : "Password"}
            type="password"
            placeholder={hasPassword ? "Enter new password" : "Enter password"}
            value={formik.values.newPassword}
            onChangeText={formik.handleChange("newPassword")}
            onBlur={formik.handleBlur("newPassword")}
            error={formik.touched.newPassword ? formik.errors.newPassword : ""}
            secureTextEntry={!showNewPassword}
            rightIcon={
              <Pressable onPress={() => setShowNewPassword(!showNewPassword)}>
                {showNewPassword ? (
                  <EyeOff size={20} color="#9CA3AF" />
                ) : (
                  <Eye size={20} color="#9CA3AF" />
                )}
              </Pressable>
            }
            hideIcon
          />

          <CustomInput
            label="Confirm Password"
            type="password"
            placeholder="Confirm password"
            value={formik.values.confirmPassword}
            onChangeText={formik.handleChange("confirmPassword")}
            onBlur={formik.handleBlur("confirmPassword")}
            error={
              formik.touched.confirmPassword
                ? formik.errors.confirmPassword
                : ""
            }
            secureTextEntry={!showConfirmPassword}
            rightIcon={
              <Pressable
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? (
                  <EyeOff size={20} color="#9CA3AF" />
                ) : (
                  <Eye size={20} color="#9CA3AF" />
                )}
              </Pressable>
            }
            hideIcon
          />
        </View>

        <View className="mt-10">
          <CustomButton
            onPress={() => formik.handleSubmit()}
            disabled={isPending || !formik.isValid || !formik.dirty}
            label={
              isPending
                ? "Processing..."
                : hasPassword
                  ? "Update Password"
                  : "Set Password"
            }
          />
        </View>
      </CustomKeyBoardView>
    </View>
  );
};

export default SecurityScreen;
