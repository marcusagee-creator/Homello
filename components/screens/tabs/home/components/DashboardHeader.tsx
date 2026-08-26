import React from "react";
import { Pressable, View } from "react-native";
import { router } from "expo-router";
import { Search } from "lucide-react-native";
import CustomText from "@/components/text/CustomText";

type DashboardHeaderProps = {
  actionLabel?: string;
  onActionPress?: () => void;
};

const DashboardHeader = ({
  actionLabel,
  onActionPress,
}: DashboardHeaderProps) => {
  return (
    <View className="px-5 pt-2 pb-3">
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1">
          <CustomText className="font-bold text-black" size={22}>
            Dashboard
          </CustomText>
        </View>
        {actionLabel ? (
          <Pressable
            onPress={onActionPress ?? (() => router.navigate("/(tabs)/search"))}
            className="flex-row items-center gap-1.5 px-3 py-2 rounded-[10px] border border-[#00000012] bg-white"
          >
            <Search size={14} color="#404040" />
            <CustomText className="text-black/75 font-medium" size={13}>
              {actionLabel}
            </CustomText>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
};

export default DashboardHeader;
