import React from "react";
import { View, Pressable } from "react-native";
import CustomText from "@/components/text/CustomText";

interface TagGroupProps {
  options: string[];
  selectedTags: string[];
  onToggle: (tag: string) => void;
}

const TagGroup: React.FC<TagGroupProps> = ({
  options,
  selectedTags,
  onToggle,
}) => {
  return (
    <View className="flex-row flex-wrap gap-2">
      {options.map((option) => {
        const isSelected = selectedTags.includes(option);
        return (
          <Pressable
            key={option}
            onPress={() => onToggle(option)}
            className={`px-4 py-2 rounded-[16px] border ${
              isSelected
                ? "bg-primary border-primary "
                : "border-black/10 bg-white"
            }`}
          >
            <CustomText
              className={` ${
                isSelected ? "text-white" : "text-black/60"
              }`}
            >
              {option}
            </CustomText>
          </Pressable>
        );
      })}
    </View>
  );
};

export default TagGroup;
