import React from "react";
import { View, Pressable } from "react-native";
import CustomText from "@/components/text/CustomText";
import { cn } from "@/utils/cn";

interface NumberSelectorProps {
  label?: string;
  options: { label: string; value: string | number }[];
  selectedValue: string | number;
  onSelect: (value: string | number) => void;
  cardClassName?: string;
}

const NumberSelector: React.FC<NumberSelectorProps> = ({
  label,
  options,
  selectedValue,
  onSelect,
  cardClassName,
}) => {
  return (
    <View className="mb-4">
      <View className="px-4">
        {label && (
          <CustomText className="text-base font-semibold mb-3">
            {label}
          </CustomText>
        )}
      </View>
      <View className="px-4">
        <View className="flex-row w-full  gap-2">
          {options.map((option) => (
            <Pressable
              key={option.value}
              onPress={() => onSelect(option.value)}
              className={cn(
                `min-w-[50px] h-[50px] px-2 py-2 border rounded-[16px]  items-center justify-center`,
                selectedValue === option.value
                  ? "border-[2px] border-primary"
                  : " border-gray-200 bg-white",
                cardClassName,
              )}
            >
              <CustomText
                className={`font-medium ${
                  selectedValue === option.value
                    ? "text-primary"
                    : "text-gray-600"
                }`}
              >
                {option.label}
              </CustomText>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
};

export default NumberSelector;
