import { View } from "react-native";
import { usePreQualificationStore } from "@/store/usePreQualificationStore";
import CustomCurrencyInput from "@/components/input/CustomCurrencyInput";

const AnnualGrossIncomeScreen = () => {
  const annualGrossIncome = usePreQualificationStore((s) => s.annualGrossIncome);
  const setAnnualGrossIncome = usePreQualificationStore((s) => s.setAnnualGrossIncome);

  return (
    <View className="mt-4">
      <CustomCurrencyInput
        label=""
        value={annualGrossIncome}
        placeholderNumber="100,000"
        onChangeValue={setAnnualGrossIncome}
        showDot={false}

      />
    </View>
  );
};

export default AnnualGrossIncomeScreen;
