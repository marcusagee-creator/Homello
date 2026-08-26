import React from "react";
import { Pressable, ScrollView, View } from "react-native";
import CustomText from "@/components/text/CustomText";

export type QuickAction = {
  key: string;
  label: string;
  icon: React.ReactNode;
  onPress: () => void;
};

type QuickActionRowProps = {
  actions: QuickAction[];
};

const QuickActionRow = ({ actions }: QuickActionRowProps) => {
  if (actions.length === 0) return null;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 20, gap: 10 }}
      className="mb-4"
    >
      {actions.map((action) => (
        <Pressable
          key={action.key}
          onPress={action.onPress}
          className="flex-row items-center gap-2 bg-white border border-[#0000001A] px-3.5 py-3 rounded-[12px]"
        >
          {action.icon}
          <CustomText className="text-[#00000099]" size={13}>
            {action.label}
          </CustomText>
        </Pressable>
      ))}
    </ScrollView>
  );
};

export default QuickActionRow;
