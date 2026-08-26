import React from "react";
import { View, Pressable } from "react-native";
import CustomText from "@/components/text/CustomText";
import { cn } from "@/utils/cn";

export type AgentSearchTab = "location" | "name";

interface AgentSearchTabsProps {
  activeTab: AgentSearchTab;
  onTabChange: (tab: AgentSearchTab) => void;
}

const AgentSearchTabs: React.FC<AgentSearchTabsProps> = ({
  activeTab,
  onTabChange,
}) => {
  return (
    <View className="flex-row items-center gap-2">
      <Pressable
        onPress={() => onTabChange("location")}
        className={cn(
          "h-[64px] px-6 rounded-[24px] border items-center justify-center",
          activeTab === "location"
            ? "bg-white border-primary"
            : "bg-white border-black/10",
        )}
      >
        <CustomText
          className={cn(
            "text-base",
            activeTab === "location" ? "text-primary" : "text-black/40",
          )}
        >
          location
        </CustomText>
      </Pressable>
      <Pressable
        onPress={() => onTabChange("name")}
        className={cn(
          "h-[64px] px-8 rounded-[24px] border items-center justify-center",
          activeTab === "name"
            ? "bg-white border-primary"
            : "bg-white border-black/10",
        )}
      >
        <CustomText
          className={cn(
            "text-base",
            activeTab === "name" ? "text-primary" : "text-black/40",
          )}
        >
          Name
        </CustomText>
      </Pressable>
    </View>
  );
};

export default React.memo(AgentSearchTabs);
