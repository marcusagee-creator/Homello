import React from "react";
import { Pressable, View } from "react-native";
import CustomText from "@/components/text/CustomText";
import { cn } from "@/utils/cn";

interface HomeTabButtonProps {
  label: string;
  isActive: boolean;
  onPress: () => void;
  textClassName?: string;
  badge?: number;
}

const HomeTabButton: React.FC<HomeTabButtonProps> = ({
  label,
  isActive,
  onPress,
  textClassName,
  badge,
}) => {
  return (
    <Pressable
      onPress={onPress}
      className="flex-1 items-center justify-center pt-2.5 pb-3 min-h-[44px]"
    >
      <View className="flex-row items-center justify-center gap-1 px-1 max-w-full">
        <CustomText
          className={cn(
            isActive ? "text-black font-semibold" : "text-[#00000066] font-medium",
            textClassName,
          )}
          size={14}
          numberOfLines={1}
        >
          {label}
        </CustomText>
        {badge != null && badge > 0 ? (
          <View className="min-w-[16px] h-4 px-1 rounded-full bg-[#0047FF] items-center justify-center">
            <CustomText className="text-white font-semibold leading-none" size={9}>
              {badge > 99 ? "99+" : badge}
            </CustomText>
          </View>
        ) : null}
      </View>
      <View
        className="absolute bottom-0 left-0 right-0 h-[2px]"
        style={{ backgroundColor: isActive ? "#0047FF" : "transparent" }}
      />
    </Pressable>
  );
};

export default HomeTabButton;
