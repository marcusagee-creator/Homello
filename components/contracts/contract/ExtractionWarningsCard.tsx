import React from "react";
import { View } from "react-native";
import CustomText from "@/components/text/CustomText";

type Props = {
  warnings: string[];
};

const ExtractionWarningsCard = ({ warnings }: Props) => {
  if (!warnings.length) return null;
  return (
    <View className="mb-6 p-4 border border-amber-200 bg-amber-50 rounded-2xl">
      <CustomText className="font-bold text-amber-900 mb-2" size={15}>
        Extraction warnings
      </CustomText>
      {warnings.map((warning, index) => (
        <CustomText key={`${warning}-${index}`} className="text-amber-900 mb-1" size={13}>
          • {warning}
        </CustomText>
      ))}
    </View>
  );
};

export default ExtractionWarningsCard;
