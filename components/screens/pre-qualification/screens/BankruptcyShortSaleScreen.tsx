import { View } from "react-native";
import { usePreQualificationStore } from "@/store/usePreQualificationStore";
import PreQualRadioRow from "../components/PreQualRadioRow";

const BankruptcyShortSaleScreen = () => {
  const hasBankruptcyShortSalePast4Years = usePreQualificationStore(
    (s) => s.hasBankruptcyShortSalePast4Years,
  );
  const setHasBankruptcyShortSalePast4Years = usePreQualificationStore(
    (s) => s.setHasBankruptcyShortSalePast4Years,
  );

  const options = [
    { label: "Yes", value: true },
    { label: "No", value: false },
  ];

  return (
    <View className="gap-y-3 mt-4">
      {options.map((opt) => {
        const selected = hasBankruptcyShortSalePast4Years === opt.value;
        return (
          <PreQualRadioRow
            key={opt.label}
            label={opt.label}
            selected={selected}
            onPress={() => setHasBankruptcyShortSalePast4Years(opt.value)}
          />
        );
      })}
    </View>
  );
};

export default BankruptcyShortSaleScreen;
