import React from "react";
import { View } from "react-native";
import CustomText from "@/components/text/CustomText";

interface DateSeparatorProps {
  date: string;
}

export const DateSeparator = ({ date }: DateSeparatorProps) => {
  return (
    <View className="items-center my-6">
      <CustomText className="text-gray-400 font-medium" size={12}>
        {date}
      </CustomText>
    </View>
  );
};

export const UnreadSeparator = () => {
  return (
    <View className="flex-row items-center my-6 px-4">
      <View className="flex-1 h-[1px] bg-primary/20" />
      <CustomText className="mx-4 text-primary font-medium" size={12}>
        Unread
      </CustomText>
      <View className="flex-1 h-[1px] bg-primary/20" />
    </View>
  );
};
