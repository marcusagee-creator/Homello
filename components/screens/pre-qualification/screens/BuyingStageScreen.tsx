import { View } from "react-native";
import {
  usePreQualificationStore,
  type PreQualTimeline,
} from "@/store/usePreQualificationStore";
import PreQualRadioRow from "../components/PreQualRadioRow";

const TIMELINE_OPTIONS: {
  key: PreQualTimeline;
  label: string;
}[] = [
  { key: "0_3_months", label: "0-3 months" },
  { key: "4_6_months", label: "4-6 months" },
  { key: "7_plus_months", label: "7+ months" },
  { key: "not_sure", label: "Not sure" },
];

const BuyingStageScreen = () => {
  const timeline = usePreQualificationStore((s) => s.timeline);
  const setTimeline = usePreQualificationStore((s) => s.setTimeline);

  return (
    <View className="gap-y-3 mt-4">
      {TIMELINE_OPTIONS.map((opt) => {
        const selected = timeline === opt.key;
        return (
          <PreQualRadioRow
            key={opt.key}
            label={opt.label}
            selected={selected}
            onPress={() => setTimeline(opt.key)}
          />
        );
      })}
    </View>
  );
};

export default BuyingStageScreen;
