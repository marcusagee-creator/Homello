import React from "react";
import { View } from "react-native";
import CustomText from "@/components/text/CustomText";

const BoughtTab = () => {
  return (
    <View className="py-10 items-center justify-center">
      <CustomText size="sm" className="text-muted">
        No items in Bought
      </CustomText>
    </View>
  );
};

export default BoughtTab;

