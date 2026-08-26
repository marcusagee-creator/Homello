import React from "react";
import { View, Pressable } from "react-native";
import { ChevronLeft } from "lucide-react-native";
import { router } from "expo-router";
import CustomText from "@/components/text/CustomText";

type Props = { topInset: number };

const ContractHeader = ({ topInset }: Props) => (
  <View
    style={{ paddingTop: topInset + 10 }}
    className="px-5 pb-4 flex-row items-center border-b border-gray-100"
  >
    <Pressable
      onPress={() => router.back()}
      className="w-10 h-10 items-center justify-center rounded-full border border-gray-200"
    >
      <ChevronLeft size={24} color="#000" />
    </Pressable>
    <View className="ml-4 flex-1">
      <CustomText className="font-bold" size={20}>
        Contract Management
      </CustomText>
      <CustomText className="text-gray-500 mt-1" size={12}>
        Review backend extraction, confirm dates, and manage the live timeline.
      </CustomText>
    </View>
  </View>
);

export default ContractHeader;
