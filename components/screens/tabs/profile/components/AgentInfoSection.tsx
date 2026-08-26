import React from "react";
import { View, Pressable, } from "react-native";
import {  MoreVertical, X } from "lucide-react-native";
import CustomText from "@/components/text/CustomText";
import { useSettingModal } from "@/contexts/model-settings";
import ProfileIdIcon from "@/assets/icons/profile/ProfileIdIcon";
import { useQuery } from "@tanstack/react-query";
import client from "@/lib/ApolloClient";
import { userProfessionalDetailsQuery } from "@/lib/graphql/professionalMutations";
import { getProfessionalLicenses } from "@/utils/professional-application";

interface AgentInfoSectionProps {
  user?: any;
  allowEdit?: boolean;
}

const AgentInfoSection: React.FC<AgentInfoSectionProps> = ({
  user,
  allowEdit = true,
}) => {
  const { openModal } = useSettingModal();

  // If allowEdit is false, we might want to use the passed user's professionalDetails
  // However, the current query is for the logged-in user.
  // Assuming the user object passed as prop has userDetails.professionalDetails
  const passedProfessionalDetails = Array.isArray(
    user?.userDetails?.professionalDetails,
  )
    ? user?.userDetails?.professionalDetails?.[0]
    : user?.userDetails?.professionalDetails;

  const { data: fetchedDetails } = useQuery({
    queryKey: ["user-professional-details"],
    queryFn: async () => {
      const result: any = await client.query({
        query: userProfessionalDetailsQuery,
        fetchPolicy: "cache-first",
      });
      return result.data?.userProfessionalDetails?.[0] || {};
    },
    enabled: allowEdit, // Only fetch if allowEdit is true
  });

  const professionalDetails = allowEdit ? fetchedDetails : passedProfessionalDetails;

  const licenses = getProfessionalLicenses(professionalDetails);
  const mlsIds = professionalDetails?.mlsIds || [];
  const serviceAreas = professionalDetails?.serviceAreaLocation || [];
  const company =
    professionalDetails?.brokerageOrCompany ||
    professionalDetails?.businessName;
  const specialties = professionalDetails?.specialties || [];

  return (
    <View className="bg-white rounded-[28px] p-6 mt-5 shadow-[0px_5px_15px_rgba(0,0,0,0.05)] border border-black/15">
      <CustomText className="text-gray-900 font-bold mb-6" size={16}>
        Professional info
      </CustomText>

      {(company || professionalDetails?.yearsOfExperience || specialties.length > 0) && (
        <View className="mb-6">
          {company ? (
            <CustomText className="text-gray-900 font-semibold" size={14}>
              {company}
            </CustomText>
          ) : null}
          {professionalDetails?.yearsOfExperience ? (
            <CustomText className="text-gray-500 mt-1" size={13}>
              {professionalDetails.yearsOfExperience}+ years of experience
            </CustomText>
          ) : null}
          {specialties.length > 0 ? (
            <View className="flex-row flex-wrap gap-2 mt-3">
              {specialties.map((item: string) => (
                <View key={item} className="bg-[#EEF1F6] px-3 py-1 rounded-full">
                  <CustomText size={12}>{item}</CustomText>
                </View>
              ))}
            </View>
          ) : null}
        </View>
      )}

      {/* Real Estate License */}
      <View className="mb-6">
        <View className="flex-row justify-between items-center mb-3">
          <View className="flex-row items-center gap-2">
            <ProfileIdIcon size={20} color="#757575" />
            <CustomText className="text-gray-900 font-bold" size={14}>
              License
            </CustomText>
          </View>
          {allowEdit && (
            <Pressable
              onPress={() => openModal("addLicenseModal")}
              className="active:opacity-70"
            >
              <CustomText className="text-primary font-bold" size={14}>
                +Add new
              </CustomText>
            </Pressable>
          )}
        </View>

        {licenses.map((license: any, index: number) => (
          <View
            key={index}
            className="border border-primary/20 rounded-[16px] p-4 mb-2"
          >
            <View className="flex-row justify-between items-start mb-2">
              <CustomText className="text-gray-900 font-bold" size={14}>
                {license.licenseNumber}
              </CustomText>
              <View className="flex-row items-center gap-2">
                <View className="bg-gray-200 px-2 py-0.5 rounded-md">
                  <CustomText size={10} className="font-medium text-[#757575]">
                    {license.licenseStatus || "Pending"}
                  </CustomText>
                </View>
                {allowEdit && (
                  <Pressable className="active:opacity-70">
                    <MoreVertical size={18} color="#000" />
                  </Pressable>
                )}
              </View>
            </View>
            <View className="flex-row gap-8">
              <CustomText className="text-gray-500" size={14}>
                {license.type || "Agent"}
              </CustomText>
              <CustomText className="text-gray-900 font-medium" size={14}>
                {license.state} {license.expiration}
              </CustomText>
            </View>
          </View>
        ))}
        {licenses.length === 0 && (
          <CustomText className="text-gray-400 italic text-center py-4" size={14}>
            No licenses added yet
          </CustomText>
        )}
      </View>

          {mlsIds.length > 0 && (
      <View className="mb-6">
        <View className="flex-row justify-between items-center mb-3">
          <View className="flex-row items-center gap-2">
            <ProfileIdIcon size={20} color="#757575" />
            <CustomText className="text-gray-900 font-bold" size={14}>
              MLS agent IDs
            </CustomText>
          </View>
          {allowEdit && (
            <Pressable className="active:opacity-70">
              <CustomText className="text-primary font-bold" size={14}>
                +Add new
              </CustomText>
            </Pressable>
          )}
        </View>
        <View className="flex-row flex-wrap gap-2">
          {mlsIds.map((mls: any, index: number) => (
            <View
              key={index}
              className="bg-[#D9D9D9] flex-row items-center gap-2 px-4 py-2 rounded-full "
            >
              <CustomText className="text-gray-900 font-medium" size={14}>
                {mls.licenseNumber} - {mls.state}
              </CustomText>
              {allowEdit && (
                <Pressable className="active:opacity-70">
                  <X size={16} color="#000" />
                </Pressable>
              )}
            </View>
          ))}
          {mlsIds.length === 0 && (
            <CustomText className="text-gray-400 italic" size={14}>
              No MLS IDs added yet
            </CustomText>
          )}
        </View>
      </View>
          )}

      {/* Service Areas */}
      <View>
        <View className="flex-row justify-between items-center mb-3">
          <View className="flex-row items-center gap-2">
            <CustomText className="text-gray-900 font-bold" size={14}>
              Service areas
            </CustomText>
          </View>
          {allowEdit && (
            <Pressable className="active:opacity-70">
              <CustomText className="text-primary font-bold" size={14}>
                +Add new
              </CustomText>
            </Pressable>
          )}
        </View>
        <View className="flex-row flex-wrap gap-2">
          {serviceAreas.map((area: any, index: number) => (
            <View
              key={index}
              className="bg-[#D9D9D9] flex-row items-center gap-2 px-4 py-2 rounded-full "
            >
              <CustomText className="text-gray-900 font-medium" size={14}>
                {area.address}
              </CustomText>
              {allowEdit && (
                <Pressable className="active:opacity-70">
                  <X size={16} color="#000" />
                </Pressable>
              )}
            </View>
          ))}
          {serviceAreas.length === 0 && (
            <CustomText className="text-gray-400 italic" size={14}>
              No service areas added yet
            </CustomText>
          )}
        </View>
      </View>
    </View>
  );
};

export default AgentInfoSection;
