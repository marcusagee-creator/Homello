import React from "react";
import { View } from "react-native";
import CustomText from "@/components/text/CustomText";
import { formatDateLabel } from "./contractUtils";

type Props = {
  cancellationReason?: string;
  cancelledAt?: string;
};

const CancelledContractCard = ({ cancellationReason, cancelledAt }: Props) => (
  <View className="mb-6 p-4 border border-gray-200 rounded-2xl bg-gray-50">
    <CustomText className="font-bold mb-2" size={16}>
      Contract cancelled
    </CustomText>
    <CustomText className="text-gray-600" size={13}>
      {cancellationReason || "This contract is no longer being tracked."}
    </CustomText>
    {!!cancelledAt && (
      <CustomText className="text-gray-500 mt-2" size={12}>
        Cancelled on {formatDateLabel(cancelledAt)}
      </CustomText>
    )}
  </View>
);

export default CancelledContractCard;
