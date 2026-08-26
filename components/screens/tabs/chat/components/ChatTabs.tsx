import React from "react";
import { View, Pressable } from "react-native";
import CustomText from "@/components/text/CustomText";
import { cn } from "@/utils/cn";

export type TabType = "All" | "Unread";

interface ChatTabsProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

const ChatTabs = ({ activeTab, onTabChange }: ChatTabsProps) => {
  return (
    <View className="mx-5 my-2 p-1 bg-black/[6%] rounded-[16px] flex-row">
      <Pressable
        onPress={() => onTabChange("All")}
        className={cn(
          "flex-1 items-center justify-center py-2.5 rounded-[16px]",
          activeTab === "All"
            ? "bg-white border border-black/10"
            : "bg-transparent",
        )}
      >
        <CustomText
          className={
            activeTab === "All"
              ? "text-black font-semibold"
              : "text-black/60 font-medium"
          }
        >
          All
        </CustomText>
      </Pressable>

      <Pressable
        onPress={() => onTabChange("Unread")}
        className={cn(
          "flex-1 items-center justify-center py-2.5 rounded-[16px]",
          activeTab === "Unread"
            ? "bg-white border border-black/10"
            : "bg-transparent",
        )}
      >
        <CustomText
          className={
            activeTab === "Unread"
              ? "text-black font-semibold"
              : "text-black/60 font-medium"
          }
        >
          Unread
        </CustomText>
      </Pressable>
    </View>
  );
};

export default ChatTabs;
