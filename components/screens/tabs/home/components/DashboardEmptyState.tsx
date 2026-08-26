import React from "react";
import { Pressable, View } from "react-native";
import type { LucideIcon } from "lucide-react-native";
import CustomText from "@/components/text/CustomText";

type DashboardEmptyStateProps = {
  icon: LucideIcon;
  title: string;
  message: string;
  actionLabel?: string;
  onActionPress?: () => void;
  compact?: boolean;
};

const DashboardEmptyState = ({
  icon: Icon,
  title,
  message,
  actionLabel,
  onActionPress,
  compact = false,
}: DashboardEmptyStateProps) => {
  return (
    <View
      className={`mx-5 border border-[#00000012] bg-[#FAFAFA] rounded-[16px] items-center ${
        compact ? "px-4 py-5" : "px-5 py-7"
      }`}
    >
      <View className="w-12 h-12 rounded-full bg-white border border-[#00000010] items-center justify-center mb-3">
        <Icon size={22} color="#606060" strokeWidth={1.75} />
      </View>
      <CustomText className="font-semibold text-black text-center" size={14}>
        {title}
      </CustomText>
      <CustomText
        className="text-black/45 text-center mt-1.5 leading-5"
        size={13}
      >
        {message}
      </CustomText>
      {actionLabel && onActionPress ? (
        <Pressable
          onPress={onActionPress}
          className="mt-4 px-4 py-2.5 rounded-[10px] bg-black"
        >
          <CustomText className="text-white font-semibold" size={13}>
            {actionLabel}
          </CustomText>
        </Pressable>
      ) : null}
    </View>
  );
};

export default DashboardEmptyState;
