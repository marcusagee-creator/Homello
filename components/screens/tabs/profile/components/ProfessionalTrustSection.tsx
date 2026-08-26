import React from "react";
import { View } from "react-native";
import { BadgeCheck } from "lucide-react-native";
import CustomText from "@/components/text/CustomText";
import { VerificationStatus } from "@/lib/graphql/graphql.schema";
import {
  PROFESSIONAL_ROLE_COPY,
  getProfessionalLicenses,
  type ProfessionalAccountRole,
} from "@/utils/professional-application";

type Props = {
  user: any;
  role?: string;
};

const ProfessionalTrustSection: React.FC<Props> = ({ user, role }) => {
  const details = user?.userDetails?.professionalDetails?.[0];
  const status = details?.professionalStatus?.status;
  const isVerified = status === VerificationStatus.Approved;
  const professionalType = (details?.professionalType ||
    role) as ProfessionalAccountRole;
  const copy =
    PROFESSIONAL_ROLE_COPY[professionalType] ||
    PROFESSIONAL_ROLE_COPY.Agent;
  const company = details?.brokerageOrCompany || details?.businessName;
  const licenses = getProfessionalLicenses(details).filter(
    (license: any) =>
      !isVerified || license.licenseStatus === "Verified" || license.licenseStatus === "Approved",
  );
  const areas = details?.serviceAreaLocation || [];
  const specialties = details?.specialties || [];

  if (!details && !role) return null;

  return (
    <View className="bg-white rounded-[16px] p-5 mt-5 border border-black/10">
      <View className="flex-row items-center gap-2">
        <BadgeCheck size={20} color={isVerified ? "#0039FF" : "#9CA3AF"} />
        <CustomText className="font-bold text-gray-900" size={16}>
          {isVerified ? "Verified professional" : copy.title}
        </CustomText>
      </View>
      <CustomText size={13} className="text-black/55 mt-1">
        {isVerified
          ? `${copy.title} credentials have been reviewed by Homello.`
          : "This professional’s credentials are not yet verified."}
      </CustomText>

      {company ? (
        <CustomText className="mt-4 font-semibold text-gray-900" size={14}>
          {company}
        </CustomText>
      ) : null}

      {details?.yearsOfExperience ? (
        <CustomText size={13} className="text-black/60 mt-1">
          {details.yearsOfExperience}+ years of experience
        </CustomText>
      ) : null}

      {licenses.length > 0 ? (
        <View className="mt-4">
          <CustomText size={12} className="text-black/45 mb-2">
            {copy.licenseLabel}
          </CustomText>
          {licenses.slice(0, 3).map((license: any) => (
            <CustomText
              key={`${license.licenseNumber}-${license.state}`}
              size={13}
              className="text-gray-800"
            >
              {license.state} · {license.licenseNumber}
            </CustomText>
          ))}
        </View>
      ) : null}

      {areas.length > 0 ? (
        <View className="mt-4">
          <CustomText size={12} className="text-black/45 mb-2">
            Service areas
          </CustomText>
          <CustomText size={13} className="text-gray-800">
            {areas
              .slice(0, 4)
              .map((area: any) => area.address || area.city)
              .filter(Boolean)
              .join(" · ")}
          </CustomText>
        </View>
      ) : null}

      {specialties.length > 0 ? (
        <View className="flex-row flex-wrap gap-2 mt-4">
          {specialties.slice(0, 6).map((item: string) => (
            <View key={item} className="bg-[#EEF1F6] px-3 py-1 rounded-full">
              <CustomText size={12}>{item}</CustomText>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
};

export default ProfessionalTrustSection;
