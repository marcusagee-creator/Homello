import React from "react";
import { View, Pressable, TextInput } from "react-native";
import { Search } from "lucide-react-native";
import CustomText from "@/components/text/CustomText";
import { cn } from "@/utils/cn";

interface AgentFiltersProps {
  activeTab: "location" | "name";
  onTabChange: (tab: "location" | "name") => void;
  searchQuery: string;
  onSearchChange: (text: string) => void;
}

const AgentFilters: React.FC<AgentFiltersProps> = ({
  activeTab,
  onTabChange,
  searchQuery,
  onSearchChange,
}) => {
  return (
    <View className="flex-row items-center gap-2 mb-8">
      <View className="flex-row items-center gap-2">
        <Pressable
          onPress={() => onTabChange("location")}
          className={cn(
            "h-[55px] px-4 rounded-[16px] border items-center justify-center",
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
            size={12}
          >
            location
          </CustomText>
        </Pressable>
        <Pressable
          onPress={() => onTabChange("name")}
          className={cn(
            "h-[55px] px-4 rounded-[16px] border items-center justify-center",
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
            size={12}
          >
            Name
          </CustomText>
        </Pressable>
      </View>

      <View className="flex-1 flex-row items-center gap-2 h-[55px] bg-white rounded-[16px] px-4 border border-black/10">
        <TextInput
          placeholder="City, Neighborhood, or zip code"
          placeholderTextColor="#8E8E93"
          className="flex-1 text-black p-0 h-full leading-none"
          value={searchQuery}
          onChangeText={onSearchChange}
          style={{
            fontSize: 12,
          }}
        />
        <View className=" h-full justify-center items-center">
          <Search size={16} color="#000" strokeWidth={2.5} />
        </View>
      </View>
    </View>
  );
};

export default AgentFilters;
