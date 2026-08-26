import { View } from "react-native";
import { usePreQualificationStore } from "@/store/usePreQualificationStore";
import CustomCurrencyInput from "@/components/input/CustomCurrencyInput";

const MonthlyMortgageScreen = () => {
  const monthlyMortgage = usePreQualificationStore((s) => s.monthlyMortgage);
  const setMonthlyMortgage = usePreQualificationStore(
    (s) => s.setMonthlyMortgage,
  );

  return (
    <View className="mt-4">
      <CustomCurrencyInput
        label="Per month"
        value={monthlyMortgage}
        placeholderNumber="2,500"
        onChangeValue={setMonthlyMortgage}
        showDot={false}
      />
    </View>
  );
};

export default MonthlyMortgageScreen;
