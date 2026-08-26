import { View } from "react-native";
import { usePreQualificationStore } from "@/store/usePreQualificationStore";
import CustomCurrencyInput from "@/components/input/CustomCurrencyInput";

const YearlyIncomeScreen = () => {
  const yearlyIncome = usePreQualificationStore((s) => s.yearlyIncome);
  const setYearlyIncome = usePreQualificationStore((s) => s.setYearlyIncome);

  return (
    <View className="mt-4">
      <CustomCurrencyInput
        label=""
        value={yearlyIncome}
        placeholderNumber="100,000"
        onChangeValue={setYearlyIncome}
        showDot={false}
      
      />
    </View>
  );
};

export default YearlyIncomeScreen;
