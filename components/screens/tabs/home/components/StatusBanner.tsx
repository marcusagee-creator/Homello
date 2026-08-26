import React from "react";
import { Pressable, View } from "react-native";
import CustomText from "@/components/text/CustomText";

type StatusBannerProps = {
  title: string;
  message: string;
  actionLabel?: string;
  onActionPress?: () => void;
};

const StatusBanner = ({
  title,
  message,
  actionLabel,
  onActionPress,
}: StatusBannerProps) => {
  return (
    <View className="mx-5 mb-4 p-4 rounded-[12px] bg-[#F7F7F7] border border-[#0000000F]">
      <CustomText className="font-bold text-black" size={14}>
        {title}
      </CustomText>
      <CustomText className="text-black/55 mt-1" size={13}>
        {message}
      </CustomText>
      {actionLabel && onActionPress ? (
        <Pressable onPress={onActionPress} className="mt-3 self-start">
          <CustomText className="text-black font-semibold" size={13}>
            {actionLabel}
          </CustomText>
        </Pressable>
      ) : null}
    </View>
  );
};

export default StatusBanner;
