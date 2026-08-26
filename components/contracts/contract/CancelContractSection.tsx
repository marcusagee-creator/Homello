import React from "react";
import { View } from "react-native";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";

type Props = {
  onCancel: () => void;
  isCancelling: boolean;
};

const CancelContractSection = ({ onCancel, isCancelling }: Props) => (
  <View className="mb-6 p-4 border border-red-200 rounded-2xl bg-red-50">
    <CustomText className="font-bold text-red-800 mb-2" size={16}>
      Cancel contract tracking
    </CustomText>
    <CustomText className="text-red-700 mb-4" size={13}>
      This uses the backend cancel flow and stops future reminders for the active contract.
    </CustomText>
    <CustomButton
      className="mb-0 bg-red-600"
      onPress={onCancel}
      loading={isCancelling}
      label="Cancel Contract"
    />
  </View>
);

export default CancelContractSection;
