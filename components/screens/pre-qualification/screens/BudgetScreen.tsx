import { View } from "react-native";
import CustomText from "@/components/text/CustomText";
import CustomCurrencyInput from "@/components/input/CustomCurrencyInput";
import { usePreQualificationStore } from "@/store/usePreQualificationStore";

const BudgetScreen = () => {
  const minPrice = usePreQualificationStore((s) => s.minPrice);
  const maxPrice = usePreQualificationStore((s) => s.maxPrice);
  const setMinPrice = usePreQualificationStore((s) => s.setMinPrice);
  const setMaxPrice = usePreQualificationStore((s) => s.setMaxPrice);

  return (
    <View>
      <CustomText className="text-black/50 mt-3" size={13}>
        You are not sure? feel free to estimate
      </CustomText>

      <View className="mt-6 gap-4">
        <CustomCurrencyInput
          label=""
          value={minPrice}
          placeholderNumber="500,000"
          onChangeValue={setMinPrice}
        />
        <CustomCurrencyInput
          label=""
          value={maxPrice}
          placeholderNumber="700,000"
          onChangeValue={setMaxPrice}
        />
      </View>
    </View>
  );
};

export default BudgetScreen;
