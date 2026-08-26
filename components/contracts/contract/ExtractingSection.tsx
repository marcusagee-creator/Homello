import React from "react";
import { View, ActivityIndicator } from "react-native";
import CustomText from "@/components/text/CustomText";

const ExtractingSection = () => (
  <View className="mb-6 items-center p-6 border border-blue-100 bg-blue-50 rounded-2xl">
    <ActivityIndicator size="large" color="#2563eb" />
    <CustomText className="text-blue-900 text-center mt-4 font-semibold" size={16}>
      Extracting dates from your contract...
    </CustomText>
    <CustomText className="text-primary text-center mt-2" size={14}>
      This request returns quickly, and the backend updates the contract status when extraction finishes.
    </CustomText>
  </View>
);

export default ExtractingSection;
