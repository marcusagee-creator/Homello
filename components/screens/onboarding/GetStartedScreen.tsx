import { Pressable, View } from "react-native";
import useInsets from "@/hooks/useInsets";
import useScreenSize from "@/hooks/useScreenSize";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import { router, useSegments, type Href } from "expo-router";
import { useMutation } from "@tanstack/react-query";
import client from "@/lib/ApolloClient";
import { updateUserMutation } from "@/lib/graphql/onboardingMutations";
import { useAuthStore } from "@/store/useAuthStore";
import Toast from "react-native-toast-message";
import { Role } from "@/lib/graphql/graphql.schema";
import { getOnboardingNext } from "@/utils/onboarding";
import { isProfessional } from "@/utils/permissions/auth-abac";
import BackIcon from "@/assets/icons/BackIcon";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { Home, Briefcase } from "lucide-react-native";

const GetStartedScreen = () => {
  const { top, bottom } = useInsets();
  const { hp } = useScreenSize();
  const segments = useSegments();
  const currentPath = `/${segments.join("/")}`;
  const user = useAuthStore((s) => s.user);
  const updateUserStore = useAuthStore((s) => s.updateUser);
  const logout = useAuthStore((s) => s.logout);
  const existingRole = user?.roles?.find(
    (role): role is string => typeof role === "string" && role.length > 0,
  );
  const [accountType, setAccountType] = useState<"consumer" | "professional">(
    existingRole && isProfessional([existingRole as Role])
      ? "professional"
      : "consumer",
  );

  const mutation = useMutation({
    mutationFn: async (userId: string) => {
      const userResult: any = await client.mutate({
        mutation: updateUserMutation,
        variables: { userId, input: { roles: [Role.Client] } },
      });

      if (userResult.errors) {
        throw new Error(userResult.errors[0].message);
      }

      return userResult.data.updateUser;
    },
    onSuccess: (data) => {
      updateUserStore(data);
      goNext(Role.Client);
    },
    onError: (error: any) => {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: error.message || "Failed to start onboarding",
      });
    },
  });

  function goNext(role: string) {
    const next = getOnboardingNext(role, currentPath);
    if (next) {
      router.replace(next as unknown as Href);
    }
  }

  const handleContinue = async () => {
    if (!user?.id) {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "User session not found. Please log in again.",
      });
      return;
    }

    if (existingRole) {
      if (isProfessional([existingRole as Role])) {
        goNext(existingRole);
        return;
      }
      if (accountType === "professional") {
        router.replace("/(onboarding)/professional-role" as unknown as Href);
        return;
      }
      goNext(existingRole);
      return;
    }

    if (accountType === "professional") {
      router.replace("/(onboarding)/professional-role" as unknown as Href);
      return;
    }

    await mutation.mutateAsync(user.id);
  };

  return (
    <View className="flex-1 bg-white w-full">
      <StatusBar style="dark" />
      <View
        className="flex-1 px-5"
        style={{
          paddingTop: top + 10,
          paddingBottom: bottom + hp(2),
        }}
      >
        <View className="flex-row items-center mb-6">
          <Pressable
            onPress={() => logout({ redirect: true })}
            className="w-[48px] h-[48px] rounded-full border border-black/10 items-center justify-center"
          >
            <BackIcon />
          </Pressable>
          <CustomText size={14} className="ml-3 tracking-tight">
            Step 1 of 8
          </CustomText>
        </View>

        <CustomText size={26} className="font-bold tracking-tight">
          How will you use Homello?
        </CustomText>
        <CustomText
          size={14}
          className="text-black/60 mt-2 w-[90%] tracking-tight"
        >
          Choose a personal account to search for homes, or a professional
          account to be verified like agents on Zillow and Realtor.com.
        </CustomText>

        <View className="mt-8 gap-3">
          <Pressable
            onPress={() => setAccountType("consumer")}
            className={`rounded-[20px] border p-5 ${
              accountType === "consumer"
                ? "border-primary bg-primary/5"
                : "border-black/10 bg-white"
            }`}
          >
            <View className="flex-row items-start gap-3">
              <View className="w-11 h-11 rounded-full bg-primary/10 items-center justify-center">
                <Home size={22} color="#0039FF" />
              </View>
              <View className="flex-1">
                <CustomText className="font-bold text-black" size={16}>
                  I’m looking for a home
                </CustomText>
                <CustomText size={13} className="text-black/55 mt-1">
                  Buy, rent, or sell as a client. You can apply as a professional
                  later from your profile.
                </CustomText>
              </View>
            </View>
          </Pressable>

          <Pressable
            onPress={() => setAccountType("professional")}
            className={`rounded-[20px] border p-5 ${
              accountType === "professional"
                ? "border-primary bg-primary/5"
                : "border-black/10 bg-white"
            }`}
          >
            <View className="flex-row items-start gap-3">
              <View className="w-11 h-11 rounded-full bg-primary/10 items-center justify-center">
                <Briefcase size={22} color="#0039FF" />
              </View>
              <View className="flex-1">
                <CustomText className="font-bold text-black" size={16}>
                  I’m a real estate professional
                </CustomText>
                <CustomText size={13} className="text-black/55 mt-1">
                  Agents, lenders, contractors, and inspectors can submit
                  credentials for review before going live.
                </CustomText>
              </View>
            </View>
          </Pressable>
        </View>

        <View className="mt-auto">
          <CustomButton
            label="Continue"
            className="mt-6 mb-0"
            onPress={handleContinue}
            loading={mutation.isPending}
          />
        </View>
      </View>
    </View>
  );
};

export default GetStartedScreen;
