import { View } from "react-native";
import {
  usePreQualificationStore,
  type PreQualBorrowerType,
} from "@/store/usePreQualificationStore";
import PreQualRadioRow from "../components/PreQualRadioRow";

const BorrowerTypeScreen = () => {
  const borrowerType = usePreQualificationStore((s) => s.borrowerType);
  const setBorrowerType = usePreQualificationStore((s) => s.setBorrowerType);

  const options: { label: string; value: Exclude<PreQualBorrowerType, null> }[] = [
    { label: "I'm the borrower", value: "borrower" },
    { label: "I have a co-borrower", value: "co_borrower" },
  ];

  return (
    <View className="gap-y-3 mt-4">
      {options.map((opt) => {
        const selected = borrowerType === opt.value;
        return (
          <PreQualRadioRow
            key={opt.value}
            label={opt.label}
            selected={selected}
            onPress={() => setBorrowerType(opt.value)}
          />
        );
      })}
    </View>
  );
};

export default BorrowerTypeScreen;
