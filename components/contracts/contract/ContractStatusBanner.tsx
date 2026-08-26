import React from "react";
import { Image, View } from "react-native";
import CustomText from "@/components/text/CustomText";
import { getStatusColor, getStatusText } from "./contractUtils";
import { cn } from "@/utils/cn";
import type { ContractPersona } from "@/lib/services/contractService";

type Props = {
  status: string;
  persona: ContractPersona;
};

const ContractStatusBanner = ({ status, persona }: Props) => (
  <View className="mb-6">
    <View className="flex-row items-center mb-3">
      <View className={cn("w-3 h-3 rounded-full", getStatusColor(status))} />
      <CustomText className="ml-2 font-medium" size={16}>
        {getStatusText(status)}
      </CustomText>
    </View>

    <View className="self-start flex-row items-center bg-amber-50 border border-amber-200 rounded-full px-3 py-2">
      {persona.avatarUrl ? (
        <Image
          source={{ uri: persona.avatarUrl }}
          style={{ width: 20, height: 20, borderRadius: 10, marginRight: 8 }}
          accessibilityLabel={persona.name}
        />
      ) : (
        <View className="w-2 h-2 rounded-full bg-amber-600 mr-2" />
      )}
      <CustomText className="text-amber-800 font-semibold" size={12}>
        {persona.name} · {persona.badgeLabel}
      </CustomText>
    </View>
    <CustomText className="text-gray-500 mt-2" size={13}>
      {persona.name} is Homello’s AI assistant for this contract and its reminders.
    </CustomText>
  </View>
);

export default ContractStatusBanner;
