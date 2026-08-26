import { View } from "react-native";
import PreQualRadioRow from "../components/PreQualRadioRow";
import { usePreQualificationStore } from "@/store/usePreQualificationStore";
import CustomText from "@/components/text/CustomText";

const FirstTimeBuyerScreen = () => {
  const firstTimeBuyer = usePreQualificationStore((s) => s.firstTimeBuyer);
  const setFirstTimeBuyer = usePreQualificationStore(
    (s) => s.setFirstTimeBuyer,
  );

  return (
    <View className="mt-4">
      <CustomText className="text-black/50 mb-6" size={14}>
        If you or your spouse are a veteran or active military, or if you’re a
        surviving spouse, you may qualify for a VA loan with $0 down and no
        private mortgage insurance (PMI).
      </CustomText>
      <View className="gap-3">
        <PreQualRadioRow
          label="Yes"
          selected={firstTimeBuyer === true}
          onPress={() => setFirstTimeBuyer(true)}
        />
        <PreQualRadioRow
          label="No"
          selected={firstTimeBuyer === false}
          onPress={() => setFirstTimeBuyer(false)}
        />
      </View>
    </View>
  );
};

export default FirstTimeBuyerScreen;
