import React, { ReactNode } from "react";
import { View } from "react-native";
import CustomText from "@/components/text/CustomText";
import { cn } from "@/utils/cn";

interface FilterAccordionProps {
  title: string;
  children: ReactNode;
  childrenClassName?: string;
  className?: string;
}

const FilterAccordion: React.FC<FilterAccordionProps> = ({
  title,
  children,
  childrenClassName = "",
  className = "",
}) => {
  return (
    <View className={cn("border-b border-black/10", className)}>
      <View className="px-4 py-4">
        <CustomText className="font-semibold" size={18}>
          {title}
        </CustomText>
      </View>
      <View className={cn("px-4 pb-4", childrenClassName)}>{children}</View>
    </View>
  );
};

export default FilterAccordion;
