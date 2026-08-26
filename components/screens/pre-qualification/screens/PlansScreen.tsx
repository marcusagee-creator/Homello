import { View } from "react-native";
import {
  usePreQualificationStore,
  type PreQualPlans,
} from "@/store/usePreQualificationStore";
import PreQualRadioRow from "../components/PreQualRadioRow";

const ROWS: {
  key: Exclude<PreQualPlans, null>;
  label: string;
}[] = [
  {
    key: "primary",
    label: "Primary residence",
  },
  {
    key: "vacation",
    label: "Secondary residence",
  },
  {
    key: "investment",
    label: "Investment property",
  },
];

const PlansScreen = () => {
  const { plans, setPlans } = usePreQualificationStore();

  return (
    <View className="gap-y-3 mt-4 ">
      {ROWS.map((r) => {
        const selected = plans === r.key;
        return (
          <PreQualRadioRow
            key={r.key}
            label={r.label}
            selected={selected}
            onPress={() => setPlans(r.key)}
          />
        );
      })}
    </View>
  );
};

export default PlansScreen;
