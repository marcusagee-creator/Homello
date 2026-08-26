import React from "react";
import { View } from "react-native";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import useInsets from "@/hooks/useInsets";
import { router } from "expo-router";
import PendingAccountIcon from "@/assets/icons/PendingAccountIcon";
import { StatusBar } from "expo-status-bar";
import { useMutation } from "@tanstack/react-query";
import client from "@/lib/ApolloClient";
import { updateUserMutation } from "@/lib/graphql/onboardingMutations";
import { useAuthStore } from "@/store/useAuthStore";
import Toast from "react-native-toast-message";
import { APP_AUTH_DEFAULT_PATH } from "@/utils/config";

const ProfilePendingScreen = () => {
  const { top } = useInsets();
  const user = useAuthStore((s) => s.user);
  const updateUserStore = useAuthStore((s) => s.updateUser);

  const mutation = useMutation({
    mutationFn: async () => {
      if (!user?.id) return;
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
    },
    onSuccess: (data: any) => {
      if (data?.updateUser) {
        updateUserStore(data.updateUser);
        router.replace(APP_AUTH_DEFAULT_PATH);
      }
    },
    onError: (error: any) => {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: error.message || "Something went wrong",
      });
    },
  });

  return (
    <View style={{ paddingTop: top }} className="flex-1 bg-white px-5">
      <StatusBar style="dark" />

      {/* Content */}
      <View className="flex-1 items-center  justify-start pt-20">
        <CustomText
          className="text-center black max-w-[80%]  tracking-tight font-medium mb-12 px-4"
          size={20}
        >
          Professional profile submitted successfully
        </CustomText>

        {/* Icon Composition */}
        <View className="relative mb-10">
          <PendingAccountIcon color="#334155" size={100} />
        </View>

        <CustomText
          className="text-center tracking-tight  font-bold mb-4"
          size={32}
        >
          Pending
        </CustomText>

        <CustomText
          className="text-center text-black/80 px-6 tracking-tight "
          size={16}
        >
          An Admin will approve your request, we will notify you once your
          professional account is approved
        </CustomText>

        <View className=" mt-10 w-full">
          <CustomButton
            label="Proceed to Homepage"
            loading={mutation.isPending}
            onPress={() => mutation.mutate()}
            textClassName="  font-semibold"
          />
        </View>
      </View>
    </View>
  );
};

export default ProfilePendingScreen;
