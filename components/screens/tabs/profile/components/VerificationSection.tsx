import React from "react";
import { View, Pressable } from "react-native";
import { router } from "expo-router";
import ShieldIcon from "@/assets/icons/profile/ShieldIcon";
import CheckIcon from "@/assets/icons/profile/CheckIcon";
import CustomText from "@/components/text/CustomText";
import { useAuthStore } from "@/store/useAuthStore";
import { VerificationStatus, Role } from "@/lib/graphql/graphql.schema";
import { isProfessional } from "@/utils/permissions/auth-abac";
import {
  PROFESSIONAL_ROLE_COPY,
  type ProfessionalAccountRole,
} from "@/utils/professional-application";

const statusCopy = (status?: string, resubmit?: boolean) => {
  if (status === VerificationStatus.Approved) {
    return {
      label: "Verified professional",
      detail: "Your credentials are live on your public profile.",
      cta: "View credentials",
    };
  }
  if (status === VerificationStatus.Review) {
    return {
      label: "Submitted for review",
      detail: "An admin is reviewing your license and business details.",
      cta: "View application",
    };
  }
  if (status === VerificationStatus.Rejected || resubmit) {
    return {
      label: "Needs resubmission",
      detail: "Update your documents and resubmit for verification.",
      cta: "Resubmit documents",
    };
  }
  if (status === VerificationStatus.Pending) {
    return {
      label: "Draft in progress",
      detail: "Finish your professional application to start verification.",
      cta: "Continue verification",
    };
  }
  return {
    label: "Not started",
    detail: "Create a professional account to appear in search with a verified badge.",
    cta: "Create professional account",
  };
};

const VerificationSection = () => {
  const user = useAuthStore((s) => s.user);
  const details = user?.userDetails?.professionalDetails?.[0];
  const professionalStatus = details?.professionalStatus?.status;
  const copy = statusCopy(professionalStatus, details?.resubmissionRequested);
  const hasProfessionalRole = isProfessional(user?.roles as Role[]);
  const role = (details?.professionalType ||
    user?.roles?.find((r) => isProfessional([r as Role]))) as
    | ProfessionalAccountRole
    | undefined;
  const roleLabel = role ? PROFESSIONAL_ROLE_COPY[role]?.title : "Professional";

  const handleCta = () => {
    if (!hasProfessionalRole || !professionalStatus) {
      router.push("/professional-account");
      return;
    }
    if (
      professionalStatus === VerificationStatus.Rejected ||
      details?.resubmissionRequested ||
      professionalStatus === VerificationStatus.Pending
    ) {
      router.push("/professional-account/details");
      return;
    }
    router.push("/professional-account/verification");
  };

  const items = [
    {
      label: "Email verified",
      isVerified: user?.userDetails?.isEmailVerified ?? false,
    },
    {
      label: "Phone verified",
      isVerified: user?.userDetails?.isPhoneVerified ?? false,
    },
    {
      label: "Identity verified",
      isVerified:
        user?.userDetails?.identityStatus?.status === VerificationStatus.Approved,
    },
    {
      label: `${roleLabel} verification`,
      isVerified: professionalStatus === VerificationStatus.Approved,
    },
  ];

  return (
    <View className="bg-white rounded-[16px] p-5 mt-5 shadow-[0px_5px_7px_rgba(0,0,0,0.1)] border border-black/15">
      <View className="flex-row items-center mb-4">
        <ShieldIcon size={20} color="#111827" />
        <CustomText className="ml-2 text-gray-900 font-bold">
          Verification and credentials
        </CustomText>
      </View>

      <View className="rounded-[14px] bg-[#F4F6FB] p-4 mb-4">
        <CustomText className="font-bold text-gray-900" size={14}>
          {copy.label}
        </CustomText>
        <CustomText size={12} className="text-black/60 mt-1">
          {copy.detail}
        </CustomText>
        {details?.professionalStatus?.note ? (
          <CustomText size={12} className="text-black/50 mt-2">
            Reviewer note: {details.professionalStatus.note}
          </CustomText>
        ) : null}
        <Pressable
          onPress={handleCta}
          className="mt-3 self-start bg-primary px-4 py-2 rounded-full"
        >
          <CustomText size={12} className="text-white font-semibold">
            {copy.cta}
          </CustomText>
        </Pressable>
      </View>

      <View className="gap-3">
        {items.map((item) => (
          <View key={item.label} className="flex-row items-center">
            <CheckIcon
              size={18}
              color={item.isVerified ? "#0039FF" : "#9CA3AF"}
            />
            <CustomText
              size="sm"
              className={`ml-3 ${item.isVerified ? "text-gray-800" : "text-gray-400"}`}
            >
              {item.label}
            </CustomText>
          </View>
        ))}
      </View>
    </View>
  );
};

export default VerificationSection;
