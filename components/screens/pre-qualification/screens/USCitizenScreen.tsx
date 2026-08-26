import { View } from "react-native";
import { usePreQualificationStore } from "@/store/usePreQualificationStore";
import PreQualRadioRow from "../components/PreQualRadioRow";

const USCitizenScreen = () => {
  const isUSCitizen = usePreQualificationStore((s) => s.isUSCitizen);
  const setIsUSCitizen = usePreQualificationStore((s) => s.setIsUSCitizen);

  const options = [
    { label: "Yes", value: true },
    { label: "No", value: false },
  ];

  return (
    <View className="gap-y-3 mt-4">
      {options.map((opt) => {
        const selected = isUSCitizen === opt.value;
        return (
          <PreQualRadioRow
            key={opt.label}
            label={opt.label}
            selected={selected}
            onPress={() => setIsUSCitizen(opt.value)}
          />
        );
      })}
    </View>
  );
};

export default USCitizenScreen;
