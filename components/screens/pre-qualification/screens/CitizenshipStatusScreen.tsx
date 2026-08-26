import { View } from "react-native";
import {
  usePreQualificationStore,
  type PreQualCitizenshipStatus,
} from "@/store/usePreQualificationStore";
import PreQualRadioRow from "../components/PreQualRadioRow";

const CitizenshipStatusScreen = () => {
  const citizenshipStatus = usePreQualificationStore((s) => s.citizenshipStatus);
  const setCitizenshipStatus = usePreQualificationStore(
    (s) => s.setCitizenshipStatus,
  );

  const options: { label: string; value: Exclude<PreQualCitizenshipStatus, null> }[] = [
    { label: "Permanent resident", value: "permanent_resident" },
    { label: "Non-permanent resident", value: "non_permanent_resident" },
    { label: "Other", value: "other" },
  ];

  return (
    <View className="gap-y-3 mt-4">
      {options.map((opt) => {
        const selected = citizenshipStatus === opt.value;
        return (
          <PreQualRadioRow
            key={opt.value}
            label={opt.label}
            selected={selected}
            onPress={() => setCitizenshipStatus(opt.value)}
          />
        );
      })}
    </View>
  );
};

export default CitizenshipStatusScreen;
