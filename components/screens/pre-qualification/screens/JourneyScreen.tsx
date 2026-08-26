import { View } from "react-native";
import {
  usePreQualificationStore,
  type JourneyStatus,
} from "@/store/usePreQualificationStore";
import PreQualRadioRow from "../components/PreQualRadioRow";

import HomeIcon from "@/assets/icons/pre-qualification/HomeIcon";
import VacationIcon from "@/assets/icons/pre-qualification/VacationIcon";
import InvestmentPropertyIcon from "@/assets/icons/pre-qualification/InvestmentPropertyIcon";

const JOURNEY_OPTIONS: {
  key: JourneyStatus;
  label: string;
  icon: React.FC<any>;
}[] = [
  {
    key: "thinking_about_buying",
    label: "I'm thinking about buying",
    icon: HomeIcon,
  },
  {
    key: "touring_open_houses",
    label: "Touring Open houses",
    icon: VacationIcon,
  },
  {
    key: "making_offers",
    label: "Making offers on a property",
    icon: InvestmentPropertyIcon,
  },
  {
    key: "signed_purchase_contract",
    label: "I've signed a purchase contract",
    icon: InvestmentPropertyIcon,
  },
];

const JourneyScreen = () => {
  const journeyStatus = usePreQualificationStore((s) => s.journeyStatus);
  const setJourneyStatus = usePreQualificationStore((s) => s.setJourneyStatus);

  return (
    <View>
      <View className="gap-y-3 mt-4">
        {JOURNEY_OPTIONS.map((opt) => {
          const selected = journeyStatus === opt.key;
          return (
            <PreQualRadioRow
              key={opt.key}
              label={opt.label}
              selected={selected}
              onPress={() => setJourneyStatus(opt.key)}
              leftIcon={
                <View className="w-11 h-11 rounded-full items-center justify-center bg-black/5">
                  <opt.icon size={22} color="#111827" />
                </View>
              }
            />
          );
        })}
      </View>
    </View>
  );
};

export default JourneyScreen;
