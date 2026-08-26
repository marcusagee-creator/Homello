import React from "react";
import { View, Pressable, type PressableProps } from "react-native";
import { ArrowRight } from "lucide-react-native";
import CustomText from "@/components/text/CustomText";

type StatCardProps = {
  icon: React.ReactNode;
  text: string;
};

export function ListingInfoStatCard({ icon, text }: StatCardProps) {
  return (
    <View className="flex-1 flex-row items-center gap-3 bg-gray-100/80 rounded-2xl px-4 py-3.5">
      <View className="items-center justify-center shrink-0">{icon}</View>
      <CustomText
        className="flex-1 text-[#334155] font-medium tracking-tight"
        size={14}
      >
        {text}
      </CustomText>
    </View>
  );
}

type ActionCardProps = {
  label: string;
  onPress?: PressableProps["onPress"];
};

export function ListingInfoActionCard({ label, onPress }: ActionCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress ?? (() => {})}
      className="w-[140px] bg-[#E8EEFF] rounded-[22px] p-4 items-center justify-center"
    >
      <View className="flex-row gap-1 items-center">
        <CustomText
          className="text-primary font-semibold tracking-tight"
          size={16}
        >
          {label}
        </CustomText>
        <ArrowRight size={18} color="#0039FF" className="" />
      </View>
    </Pressable>
  );
}
