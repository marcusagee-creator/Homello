import { View } from "react-native";
import CustomText from "@/components/text/CustomText";
import CustomCurrencyInput from "@/components/input/CustomCurrencyInput";
import { usePreQualificationStore } from "@/store/usePreQualificationStore";

const DownPaymentScreen = () => {
  const downPayment = usePreQualificationStore((s) => s.downPayment);
  const setDownPayment = usePreQualificationStore((s) => s.setDownPayment);

  return (
    <View>
      <View className="mt-6">
        <CustomCurrencyInput
          label=""
          value={downPayment}
          placeholderNumber="100,000"
          onChangeValue={setDownPayment}
          showLabel={true}
        />
      </View>
    </View>
  );
};

export default DownPaymentScreen;
