import { View } from "react-native";
import CustomText from "@/components/text/CustomText";
import { usePreQualificationStore } from "@/store/usePreQualificationStore";
import PreQualRadioRow from "../components/PreQualRadioRow";

const MilitaryAffiliationScreen = () => {
  const hasMilitaryAffiliation = usePreQualificationStore(
    (s) => s.hasMilitaryAffiliation,
  );
  const setHasMilitaryAffiliation = usePreQualificationStore(
    (s) => s.setHasMilitaryAffiliation,
  );

  const options = [
    { label: "Yes", value: true },
    { label: "No", value: false },
  ];

  return (
    <View className="mt-4">
      <CustomText className="text-black/50 text-base mb-6" size={14}>
        If you or your spouse are a veteran or active military, or if you&apos;re a```
        surviving spouse, you may qualify for a VA loan with $0 down and no
        private mortgage insurance (PMI).
```      </CustomText>

      <View className="gap-y-3">
        {options.map((opt) => {
          const selected = hasMilitaryAffiliation === opt.value;
          return (
            <PreQualRadioRow
              key={opt.label}
              label={opt.label}
              selected={selected}
              onPress={() => setHasMilitaryAffiliation(opt.value)}
            />
          );
        })}
      </View>
    </View>
  );
};

export default MilitaryAffiliationScreen;
