import { View } from "react-native";
import PreQualRadioRow from "../components/PreQualRadioRow";
import {
  usePreQualificationStore,
  type PreQualCreditScore,
} from "@/store/usePreQualificationStore";
import CustomText from "@/components/text/CustomText";

const CreditScoreScreen = () => {
  const creditScore = usePreQualificationStore((s) => s.creditScore);
  const setCreditScore = usePreQualificationStore((s) => s.setCreditScore);

  const rows: { key: Exclude<PreQualCreditScore, null>; label: string }[] = [
    { key: "excellent_750_plus", label: "Excellent (750+)" },
    { key: "good_680_719", label: "Good (680 to 719)" },
    { key: "fair_620_679", label: "Fair (620 to 679)" },
    { key: "poor_619_below", label: "Poor (619 and below)" },
  ];

  return (
    <View className="mt-4">
      <CustomText className="text-black/50 text-base mb-6" size={14}>
        Your credit score affects the loan programs and interest rates you may
        qualify for, as well as the amount you’ll need to put down.
      </CustomText>
      <View className="gap-3">
        {rows.map((r) => (
          <PreQualRadioRow
            key={r.key}
            label={r.label}
            selected={creditScore === r.key}
            onPress={() => setCreditScore(r.key)}
          />
        ))}
      </View>
    </View>
  );
};

export default CreditScoreScreen;
