import React from "react";
import { View, Pressable } from "react-native";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import useInsets from "@/hooks/useInsets";
import { router, useSegments, type Href } from "expo-router";
import BackIcon from "@/assets/icons/BackIcon";
import { StatusBar } from "expo-status-bar";
import { useAuthStore } from "@/store/useAuthStore";
import { getOnboardingNext, getOnboardingPrev } from "@/utils/onboarding";
import { getPrimaryRole } from "@/utils/permissions/auth-abac";
import { LinearGradient } from "expo-linear-gradient";
import ConfirmIcon from "@/assets/icons/ConfirmIcon";
import { useMutation } from "@tanstack/react-query";
import client from "@/lib/ApolloClient";
import { updateUserMutation } from "@/lib/graphql/onboardingMutations";
import Toast from "react-native-toast-message";
import { APP_AUTH_DEFAULT_PATH } from "@/utils/config";

const PhoneVerifiedScreen = () => {
  const { top } = useInsets();
  const segments = useSegments();
  const currentPath = `/${segments.join("/")}`;
  const user = useAuthStore((s) => s.user);
  const updateUserStore = useAuthStore((s) => s.updateUser);
  const userRole = getPrimaryRole(user?.roles);
  const nextPath = userRole
    ? getOnboardingNext(userRole, currentPath)
    : null;
  const continuesToPreferences = nextPath?.includes("preferences");

  const mutation = useMutation({
    mutationFn: async (nextPath: string) => {
      if (!user?.id) return;

      // Only set isOnBoardingComplete if going to profile-pending
      if (nextPath.includes("profile-pending")) {
        const result: any = await client.mutate({
          mutation: updateUserMutation,
          variables: {
            userId: user.id,
            input: { isOnBoardingComplete: true },
          },
        });
        if (result.errors) {
          throw new Error(result.errors[0].message);
        }
        return result.data;
      }
      return null;
    },
    onSuccess: (data: any, nextPath: string) => {
      if (data?.updateUser) {
        updateUserStore(data.updateUser);
      }
      router.replace(nextPath as unknown as Href);
    },
    onError: (error: any) => {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: error.message || "Something went wrong",
      });
    },
  });

  const handleNext = () => {
    if (userRole) {
      const next = getOnboardingNext(userRole, currentPath);
      if (next) {
        if (next.includes("profile-pending")) {
          mutation.mutate(next);
        } else {
            router.push(next as unknown as Href);
        }
      } else {
        router.replace(APP_AUTH_DEFAULT_PATH);
      }
    } else {
      router.replace(APP_AUTH_DEFAULT_PATH);
    }
  };

  return (
    <View style={{ paddingTop: top }} className="flex-1 bg-white px-5">
      <StatusBar style="dark" />

      {/* Header */}
      <View className="flex-row items-center mt-2 mb-6">
        <Pressable
          onPress={() => {
            const prev = getOnboardingPrev(userRole as string, currentPath);
            if (prev) router.replace(prev as unknown as Href);
            else router.back();
          }}
          className="w-[48px] h-[48px] rounded-full border border-black/10 items-center justify-center"
        >
          <BackIcon />
        </Pressable>
        <CustomText className="ml-4 font-medium" size={18}>
          Phone Verified
        </CustomText>
      </View>

      {/* Progress Bar */}
      <View className="flex-row h-2 w-full mb-10 px-2">
        <View className="flex-1 bg-black/10 rounded-full mr-1" />
        <View className="flex-1 bg-primary rounded-full mx-1" />
        <View className="flex-1  bg-black/10 rounded-full ml-1" />
      </View>

      {/* Content */}
      <View className="flex-1 items-center justify-start pt-20 ">
        <CustomText className="text-center font-bold mb-4" size={32}>
          Phone Verified Successfully
        </CustomText>

        <CustomText
          className="text-center text-black/60 mb-10 px-10 max-w-[79%]"
          size={16}
        >
          {continuesToPreferences
            ? "Proceed to set your home preferences"
            : "Proceed to verify your professional identity"}
        </CustomText>

        <View className="mt-10 items-center">
          <View className="w-[80px] h-[80px] rounded-full overflow-hidden items-center justify-center">
            <LinearGradient
              colors={["#3B82F6", "#0047FF"]}
              style={{ width: "100%", height: "100%" }}
            />
            <View className="absolute inset-0 items-center justify-center">
              <ConfirmIcon size={44} color="#FFFFFF" />
            </View>
          </View>
        </View>
        <View className=" w-full pt-5">
          <CustomButton
            label={continuesToPreferences ? "Continue" : "Verify Identity"}
            onPress={handleNext}
            loading={mutation.isPending}
            textClassName=" font-semibold"
          />
        </View>
      </View>
    </View>
  );
};

export default PhoneVerifiedScreen;
