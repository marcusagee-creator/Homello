import React from "react";
import { View, Pressable } from "react-native";
import CustomText from "@/components/text/CustomText";
import {
  PROPERTY_SUBTYPE_CONFIG,
  getSelectedPropertySubTypeCategories,
} from "@/config/filterConfig";

interface PropertyTypeGridProps {
  selectedSubtypes: string[];
  onToggle: (categoryValue: string) => void;
}

const PropertyTypeGrid: React.FC<PropertyTypeGridProps> = ({
  selectedSubtypes,
  onToggle,
}) => {
  const selectedCategories = new Set(
    getSelectedPropertySubTypeCategories(selectedSubtypes).map((c) => c.value),
  );

  return (
    <View className="flex-row flex-wrap justify-between">
      {PROPERTY_SUBTYPE_CONFIG.map((type) => {
        const isSelected = selectedCategories.has(type.value);
        return (
          <Pressable
            key={type.value}
            onPress={() => onToggle(type.value)}
            className={`w-[48%] mb-3 py-5 p-4 rounded-[16px] border items-center justify-center ${
              isSelected ? "border-primary bg-primary" : "border-black/10 bg-white"
            }`}
          >
            <type.Icon
              color={isSelected ? "#FFFFFF" : "#6B7280"}
              size={32}
            />
            <CustomText
              className={`mt-2 ${isSelected ? "text-white" : "text-black/60"}`}
            >
              {type.label}
            </CustomText>
          </Pressable>
        );
      })}
    </View>
  );
};

export default PropertyTypeGrid;
