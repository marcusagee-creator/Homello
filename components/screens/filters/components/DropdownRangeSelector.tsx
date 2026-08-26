import React from "react";
import { View } from "react-native";
import CustomText from "@/components/text/CustomText";
import CustomDropDownList from "@/components/input/CustomDropDownList";
import { cn } from "@/utils/cn";

interface DropdownRangeSelectorProps {
  label: string;
  minOptions: string[];
  maxOptions: string[];
  selectedMin: string;
  selectedMax: string;
  onMinSelect: (value: string) => void;
  onMaxSelect: (value: string) => void;
  suffix?: string;
  className?:string
}

const DropdownRangeSelector: React.FC<DropdownRangeSelectorProps> = ({
  label,
  minOptions,
  maxOptions,
  selectedMin,
  selectedMax,
  onMinSelect,
  onMaxSelect,
  suffix = "",
  className = "",
}) => {
  const renderLabel = (value: string | undefined, type: "min" | "max") => {
    if (!value || value.includes("No ")) {
      return (
        <CustomText className="text-black" size="md">
          {value || `No ${type === "min" ? "Min" : "Max"}`}
        </CustomText>
      );
    }
    
    // Add comma for thousands if value is numeric and doesn't already have it
    let formattedValue = value;
    if (!isNaN(Number(value.replace("+", "")))) {
      const isPlus = value.endsWith("+");
      const numStr = value.replace("+", "");
      formattedValue = Number(numStr).toLocaleString() + (isPlus ? "+" : "");
    }

    return (
      <View className="flex-row items-center">
        <CustomText className="text-black" size="md">
          {formattedValue}{suffix}
        </CustomText>
        <CustomText className="text-gray-400" size="md">
          {" "}· {type}
        </CustomText>
      </View>
    );
  };

  return (
    <View className={cn("mb-4", className)}>
      <CustomText className="text-base font-semibold mb-3">{label}</CustomText>
      <View className="flex-row justify-between gap-4">
        <View className="flex-1">
          <CustomDropDownList
            options={minOptions}
            value={selectedMin}
            onSelect={onMinSelect}
            placeholder="No Min"
            renderSelectedLabel={(label) => renderLabel(label, "min")}
          />
        </View>
        <View className="flex-1">
          <CustomDropDownList
            options={maxOptions}
            value={selectedMax}
            onSelect={onMaxSelect}
            placeholder="No Max"
            renderSelectedLabel={(label) => renderLabel(label, "max")}
          />
        </View>
      </View>
    </View>
  );
};

export default DropdownRangeSelector;
