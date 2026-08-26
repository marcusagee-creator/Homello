import { View } from "react-native";
import CustomText from "@/components/text/CustomText";
import { usePreQualificationStore } from "@/store/usePreQualificationStore";
import PreQualCheckboxRow from "../components/PreQualCheckboxRow";

const OPTIONS = [
  { label: "Employed (W-2)", value: "employed_w2" },
  {
    label: "Self-employed/independent contractor (1099)",
    value: "self_employed_1099",
  },
  { label: "Retirement", value: "retirement" },
  { label: "Other", value: "other" },
];

const IncomeSourcesScreen = () => {
  const incomeSources = usePreQualificationStore((s) => s.incomeSources);
  const setIncomeSources = usePreQualificationStore((s) => s.setIncomeSources);

  const toggleSource = (value: string) => {
    if (incomeSources.includes(value)) {
      setIncomeSources(incomeSources.filter((s) => s !== value));
    } else {
      setIncomeSources([...incomeSources, value]);
    }
  };

  return (
    <View className="mt-4">
      <CustomText className="text-black/50 mb-6" size={14}>
        Knowing this will help us figure out how much home makes sense for your
        budget.
      </CustomText>

      <View className="gap-y-3">
        {OPTIONS.map((opt) => (
          <PreQualCheckboxRow
            key={opt.value}
            label={opt.label}
            selected={incomeSources.includes(opt.value)}
            onPress={() => toggleSource(opt.value)}
          />
        ))}
      </View>
    </View>
  );
};

export default IncomeSourcesScreen;
