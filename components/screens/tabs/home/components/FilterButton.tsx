import React from "react";
import { Pressable, View } from "react-native";
import CustomText from "@/components/text/CustomText";
import { ChevronDown } from "lucide-react-native";
import { cn } from "@/utils/cn";

interface FilterButtonProps {
  label: string;
  icon?: React.ReactNode;
  isActive?: boolean;
  hasDropdown?: boolean;
  onPress?: () => void;
}

const FilterButton: React.FC<FilterButtonProps> = ({
  label,
  icon,
  isActive = false,
  hasDropdown = true,
  onPress,
}) => (
  <Pressable
    className={cn(
      "flex-row items-center p-4 rounded-[16px] ",
      isActive
        ? "bg-black "
        : "bg-black/5 ",
    )}
    onPress={onPress}
  >
    {icon && <View className="mr-1.5">{icon}</View>}
    <CustomText
      className={cn(
        "font-normal  leading-tight",
        isActive ? "text-white" : "text-black/60",
      )}
    >
      {label}
    </CustomText>
    {hasDropdown && (
      <ChevronDown
        size={16}
        color={isActive ? "#FFFFFF" : "#606060"}
        style={{ marginLeft: 4 }}
      />
    )}
  </Pressable>
);

export default FilterButton;
