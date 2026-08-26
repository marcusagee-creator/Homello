import React from "react";
import { View, Pressable, ActivityIndicator } from "react-native";
import VerifiedIcon from "@/assets/icons/profile/VerifiedIcon";
import CustomText from "@/components/text/CustomText";
import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/store/useAuthStore";
import { router } from "expo-router";
import moment from "moment";
import { preQualificationService } from "@/lib/services/preQualificationService";
import { VerificationStatus } from "@/lib/graphql/graphql.schema";

const PreQualificationSection = () => {
  const user = useAuthStore((s) => s.user);
  const userId = useAuthStore((s) => s.userId);

  const {
    data: preQualResponse,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["user-prequalification-details", userId],
    queryFn: () => preQualificationService.getUserPreQualificationDetails(),
    enabled: !!userId,
  });

  if (error) {
    console.log("Error fetching pre-qualification details:", error);
  }

  // Use either the query response or the user object from the store
  const preQualData =
    preQualResponse?.data || user?.userDetails?.preQualificationDetails || null;
  const isPreQualified =
    preQualData?.preQualificationStatus?.status === VerificationStatus.Approved;

    console.log(preQualResponse)
  return (
    <View className="bg-white rounded-[28px] p-6 mt-5 shadow-[0px_5px_15px_rgba(0,0,0,0.05)] border border-black/15">
      {isLoading ? (
        <>
          <View className="bg-white rounded-[28px] p-6 mt-5 border border-black/15 items-center justify-center min-h-[200px]">
            <ActivityIndicator color="#0039FF" />
          </View>
        </>
      ) : !isPreQualified ? (
        <>
          <View className="flex-row justify-between items-center mb-4">
            <CustomText size={18} className="text-gray-900 font-bold">
              Get Pre-qualified
            </CustomText>
          </View>
          <CustomText size={14} className="text-gray-500 mb-6">
            Find out how much you can afford and get a pre-qualification letter
            in minutes.
          </CustomText>
          <Pressable
            onPress={() => {
              router.navigate("/pre-qualification");
            }}
            className="h-[60px] bg-primary rounded-[20px] items-center justify-center active:opacity-80"
          >
            <CustomText size="md" className="text-white font-bold">
              Start Pre-qualification
            </CustomText>
          </Pressable>
        </>
      ) : (
        <>
          <View className="flex-row justify-between items-center mb-6">
            <CustomText size={14} className="text-gray-500">
              Status:
            </CustomText>
            <View className="flex-row items-center">
              <CustomText size={14} className="mr-2 text-gray-900 font-bold">
                Pre-qualified
              </CustomText>
              <VerifiedIcon size={32} color="#0039FF" />
            </View>
          </View>

          <View className="mb-6">
            <CustomText size={14} className="text-gray-900 font-medium mb-1">
              Loan Amount
            </CustomText>
            <CustomText size={24} className="text-gray-900 font-bold">
              {preQualData?.budget || "$0.00"}
            </CustomText>
          </View>

          <View className="flex-row justify-between mb-4">
            <CustomText size={16} className="text-gray-400">
              Lender
            </CustomText>
            <CustomText size={16} className="text-primary font-semibold">
              {preQualData?.hasRealEstateAgent === "true"
                ? "Personal Lender"
                : "Homello Partner"}
            </CustomText>
          </View>

          <View className="flex-row justify-between mb-8">
            <CustomText size={16} className="text-gray-400">
              Updated On
            </CustomText>
            <CustomText size={16} className="text-primary font-semibold">
              {preQualData?.preQualificationStatus?.updatedAt
                ? moment(preQualData.preQualificationStatus.updatedAt).format(
                    "MMM D, YYYY",
                  )
                : user?.userDetails?.updatedAt
                  ? moment(user.userDetails.updatedAt).format("MMM D, YYYY")
                  : moment().format("MMM D, YYYY")}
            </CustomText>
          </View>

          <View className="flex-row gap-3">
            <Pressable
              onPress={() => router.navigate("/lenders")}
              className="flex-1 h-[60px] bg-primary rounded-[20px] items-center justify-center active:opacity-80"
            >
              <CustomText size="md" className="text-white font-bold">
                Contact Lender
              </CustomText>
            </Pressable>

            <Pressable
              onPress={() => router.push("/pre-qualification")}
              className="flex-1 h-[60px] bg-gray-100 rounded-[20px] items-center justify-center active:opacity-80"
            >
              <CustomText size="md" className="text-gray-900 font-bold">
                Update Details
              </CustomText>
            </Pressable>
          </View>
        </>
      )}
    </View>
  );
};

export default PreQualificationSection;
