import { Pressable, View, ScrollView } from "react-native";
import useInsets from "@/hooks/useInsets";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import { router, useSegments, type Href } from "expo-router";
import { useMutation } from "@tanstack/react-query";
import client from "@/lib/ApolloClient";
import { updateUserMutation } from "@/lib/graphql/onboardingMutations";
import { useAuthStore } from "@/store/useAuthStore";
import Toast from "react-native-toast-message";
import { Role } from "@/lib/graphql/graphql.schema";
import { getOnboardingNext, getOnboardingPrev } from "@/utils/onboarding";
import {
  PROFESSIONAL_ACCOUNT_ROLES,
  PROFESSIONAL_ROLE_COPY,
  type ProfessionalAccountRole,
} from "@/utils/professional-application";
import { isProfessional } from "@/utils/permissions/auth-abac";
import BackIcon from "@/assets/icons/BackIcon";
import { StatusBar } from "expo-status-bar";
import { useMemo, useState } from "react";
import { ShieldCheck } from "lucide-react-native";

type Props = {
  mode?: "onboarding" | "standalone";
};

const ProfessionalRoleScreen = ({ mode = "onboarding" }: Props) => {
  const { top, bottom } = useInsets();
  const segments = useSegments();
  const currentPath = `/${segments.join("/")}`;
  const user = useAuthStore((s) => s.user);
  const updateUserStore = useAuthStore((s) => s.updateUser);
  const existingProfessionalRole = useMemo(
    () =>
      (user?.roles || []).find((role) =>
        isProfessional(role ? [role as Role] : []),
      ) as ProfessionalAccountRole | undefined,
    [user?.roles],
  );
  const [selectedRole, setSelectedRole] = useState<ProfessionalAccountRole>(
    existingProfessionalRole || Role.Agent,
  );

  const mutation = useMutation({
    mutationFn: async (role: ProfessionalAccountRole) => {
      if (!user?.id) throw new Error("User session not found.");
      const result: any = await client.mutate({
        mutation: updateUserMutation,
        variables: { userId: user.id, input: { roles: [role] } },
      });
      if (result.errors) throw new Error(result.errors[0].message);
      return result.data.updateUser;
    },
    onSuccess: (data, role) => {
      updateUserStore(data);
      if (mode === "standalone") {
        router.push("/professional-account/details");
        return;
      }
      const next = getOnboardingNext(role, currentPath);
      if (next) router.replace(next as unknown as Href);
    },
    onError: (error: any) => {
      Toast.show({
        type: "error",
        text1: "Could not save role",
        text2: error.message || "Please try again.",
      });
    },
  });

  const handleBack = () => {
    if (mode === "standalone") {
      router.back();
      return;
    }
    const prev = getOnboardingPrev(selectedRole, currentPath);
    if (prev) router.replace(prev as unknown as Href);
    else router.back();
  };

  return (
    <View className="flex-1 bg-white" style={{ paddingTop: top + 10 }}>
      <StatusBar style="dark" />
      <View className="px-5 flex-row items-center mb-4">
        <Pressable
          onPress={handleBack}
          className="w-[48px] h-[48px] rounded-full border border-black/10 items-center justify-center"
        >
          <BackIcon />
        </Pressable>
        <CustomText size={14} className="ml-3 tracking-tight">
          {mode === "onboarding" ? "Step 2 of 8" : "Create professional account"}
        </CustomText>
      </View>

      <ScrollView
        className="flex-1 px-5"
        contentContainerStyle={{ paddingBottom: bottom + 24 }}
        showsVerticalScrollIndicator={false}
      >
        <CustomText size={26} className="font-bold tracking-tight">
          Select your profession
        </CustomText>
        <CustomText size={14} className="text-black/60 mt-2 tracking-tight">
          Homello verifies licenses before your public profile can appear in
          search, similar to major real-estate marketplaces.
        </CustomText>

        <View className="mt-6 gap-3">
          {PROFESSIONAL_ACCOUNT_ROLES.map((role) => {
            const copy = PROFESSIONAL_ROLE_COPY[role];
            const selected = selectedRole === role;
            return (
              <Pressable
                key={role}
                onPress={() => setSelectedRole(role)}
                className={`rounded-[20px] border p-5 ${
                  selected ? "border-primary bg-primary/5" : "border-black/10"
                }`}
              >
                <CustomText className="font-bold text-black" size={16}>
                  {copy.title}
                </CustomText>
                <CustomText size={13} className="text-black/55 mt-1">
                  {copy.subtitle}
                </CustomText>
              </Pressable>
            );
          })}
        </View>

        <View className="mt-6 flex-row items-start gap-3 rounded-[16px] bg-[#F4F6FB] p-4">
          <ShieldCheck size={20} color="#0039FF" />
          <CustomText size={13} className="flex-1 text-black/70">
            Your profile stays private until an admin reviews your license and
            business details.
          </CustomText>
        </View>
      </ScrollView>

      <View className="px-5" style={{ paddingBottom: bottom + 16 }}>
        <CustomButton
          label="Continue"
          onPress={() => mutation.mutate(selectedRole)}
          loading={mutation.isPending}
        />
      </View>
    </View>
  );
};

export default ProfessionalRoleScreen;
