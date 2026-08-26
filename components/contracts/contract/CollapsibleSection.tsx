import React from "react";
import { View } from "react-native";
import CustomText from "@/components/text/CustomText";

type CollapsibleSectionProps = {
  title: string;
  subtitle?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
  testID?: string;
};

const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({
  title,
  subtitle,
  children,
  testID,
}) => {
  return (
    <View
      className="bg-white border border-black/10 rounded-[20px] overflow-hidden mb-4"
      testID={testID}
    >
      <View className="px-4 pt-4 pb-2">
        <CustomText className="font-bold" size={16}>
          {title}
        </CustomText>
        {!!subtitle && (
          <CustomText className="text-muted mt-1" size={13}>
            {subtitle}
          </CustomText>
        )}
      </View>

      <View className="px-4 pb-4 pt-0">{children}</View>
    </View>
  );
};

export default CollapsibleSection;
