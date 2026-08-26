import React from "react";
import { ActivityIndicator, Pressable, ScrollView, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { router, useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import CustomText from "@/components/text/CustomText";
import useInsets from "@/hooks/useInsets";
import Avatar from "@/components/custom/Avatar";
import { professionalService } from "@/lib/services/professionalService";
import { Role } from "@/lib/graphql/graphql.schema";

type ContractorItem = {
  id: string;
  name: string;
  region: string;
  avatar?: string;
};

export default function SelectContractorScreen() {
  const { top, bottom } = useInsets();
  const { dealId } = useLocalSearchParams<{ dealId?: string }>();

  const { data: contractors = [], isLoading } = useQuery({
    queryKey: ["contractors", "directory"],
    queryFn: async () => {
      const response = await professionalService.getProfessionals({
        type: "Contractor",
        page: 1,
        limit: 30,
        professionalFilter: {},
      });
      if (!response.success || !response.data) return [];

      return response.data.data.map((user: any) => {
        const address = user.userDetails?.address;
        const profDetails = user.userDetails?.professionalDetails?.[0];
        const serviceArea = profDetails?.serviceAreaLocation?.[0]?.address;

        let region = "Serving United States";
        if (address?.city && address?.state) {
          region = `${address.city}, ${address.state}`;
        } else if (serviceArea) {
          region = String(serviceArea);
        }

        return {
          id: user.id,
          name:
            `${user.firstName || ""} ${user.lastName || ""}`.trim() ||
            "Contractor",
          region,
          avatar: user.profileImage?.url,
        } satisfies ContractorItem;
      });
    },
  });

  const openProfile = (contractor: ContractorItem) => {
    router.push({
      pathname: "/profile/[id]",
      params: {
        id: contractor.id,
        role: Role.Contractor,
        ...(dealId ? { dealId } : {}),
      },
    });
  };

  return (
    <View className="flex-1 bg-white">
      <StatusBar style="dark" />
      <View
        style={{ paddingTop: top + 10 }}
        className="px-5 pb-4 flex-row items-center border-b border-gray-100"
      >
        <Pressable
          onPress={() => router.back()}
          className="w-10 h-10 items-center justify-center rounded-full border border-gray-200"
        >
          <ChevronLeft size={24} color="#000" />
        </Pressable>
        <CustomText className="ml-4 font-bold" size={20}>
          Find Contractors
        </CustomText>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: bottom + 40 }}
      >
        <CustomText className="text-black/50 mb-4" size={14}>
          Browse Homello contractors. Open a profile to message them or add them
          to a deal.
        </CustomText>

        {isLoading ? (
          <ActivityIndicator color="#000" className="my-8" />
        ) : contractors.length === 0 ? (
          <View className="py-10 items-center">
            <CustomText className="text-black/50 text-center" size={14}>
              No contractors found yet.
            </CustomText>
          </View>
        ) : (
          contractors.map((contractor) => (
            <Pressable
              key={contractor.id}
              onPress={() => openProfile(contractor)}
              className="flex-row items-center border border-[#00000012] rounded-[14px] px-3.5 py-3.5 bg-white mb-2.5"
            >
              <Avatar
                img={contractor.avatar}
                fullName={contractor.name}
                width={48}
                height={48}
                showDefaultAvatar
                className="rounded-full"
                innerClassName="rounded-full"
              />
              <View className="flex-1 ml-3 mr-2">
                <CustomText className="font-semibold text-black" size={14}>
                  {contractor.name}
                </CustomText>
                <CustomText className="text-black/45 mt-0.5" size={12}>
                  {contractor.region}
                </CustomText>
              </View>
              <ChevronRight size={18} color="#B0B0B0" />
            </Pressable>
          ))
        )}
      </ScrollView>
    </View>
  );
}
