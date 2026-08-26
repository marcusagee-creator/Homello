import { View } from "react-native";
import {
  usePreQualificationStore,
  type PreQualPropertyType,
} from "@/store/usePreQualificationStore";
import PreQualRadioRow from "../components/PreQualRadioRow";
import HomeIcon from "@/assets/icons/pre-qualification/HomeIcon";
import VacationIcon from "@/assets/icons/pre-qualification/VacationIcon";
import InvestmentPropertyIcon from "@/assets/icons/pre-qualification/InvestmentPropertyIcon";

const OPTIONS: {
  key: Exclude<PreQualPropertyType, null>;
  label: string;
  icon: React.FC<any>;
}[] = [
  {
    key: "single_family",
    label: "Single family",
    icon: HomeIcon,
  },
  {
    key: "townhome_condo",
    label: "Townhome or Condo",
    icon: VacationIcon,
  },
  {
    key: "mobile_manufactured",
    label: "Mobile or manufactured",
    icon: InvestmentPropertyIcon,
  },
];

const PropertyTypeScreen = () => {
  const propertyType = usePreQualificationStore((s) => s.propertyType);
  const setPropertyType = usePreQualificationStore((s) => s.setPropertyType);

  return (
    <View className="gap-y-3 mt-4">
      {OPTIONS.map((opt) => {
        const selected = propertyType === opt.key;
        return (
          <PreQualRadioRow
            key={opt.key}
            label={opt.label}
            selected={selected}
            onPress={() => setPropertyType(opt.key)}
            leftIcon={
              <View className="w-11 h-11 rounded-full items-center justify-center bg-black/5">
                <opt.icon size={22} color="#111827" />
              </View>
            }
          />
        );
      })}
    </View>
  );
};

export default PropertyTypeScreen;
