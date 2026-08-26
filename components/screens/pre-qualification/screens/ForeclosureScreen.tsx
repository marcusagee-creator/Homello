import { View } from "react-native";
import { usePreQualificationStore } from "@/store/usePreQualificationStore";
import PreQualRadioRow from "../components/PreQualRadioRow";

const ForeclosureScreen = () => {
  const hasForeclosurePast7Years = usePreQualificationStore(
    (s) => s.hasForeclosurePast7Years,
  );
  const setHasForeclosurePast7Years = usePreQualificationStore(
    (s) => s.setHasForeclosurePast7Years,
  );

  const options = [
    { label: "Yes", value: true },
    { label: "No", value: false },
  ];

  return (
    <View className="gap-y-3 mt-4">
      {options.map((opt) => {
        const selected = hasForeclosurePast7Years === opt.value;
        return (
          <PreQualRadioRow
            key={opt.label}
            label={opt.label}
            selected={selected}
            onPress={() => setHasForeclosurePast7Years(opt.value)}
          />
        );
      })}
    </View>
  );
};

export default ForeclosureScreen;
