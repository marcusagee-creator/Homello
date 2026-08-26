import { Pressable, View } from "react-native";
import CustomText from "@/components/text/CustomText";
import { usePreQualificationStore } from "@/store/usePreQualificationStore";
import { cn } from "@/utils/cn";
import CustomCurrencyInput from "@/components/input/CustomCurrencyInput";

const AdditionalFundsScreen = () => {
  const useAdditionalFunds = usePreQualificationStore(
    (s) => s.useAdditionalFunds,
  );
  const setUseAdditionalFunds = usePreQualificationStore(
    (s) => s.setUseAdditionalFunds,
  );
  const additionalFundsAmount = usePreQualificationStore(
    (s) => s.additionalFundsAmount,
  );
  const setAdditionalFundsAmount = usePreQualificationStore(
    (s) => s.setAdditionalFundsAmount,
  );

  const options = [
    { label: "Yes", value: true },
    { label: "No", value: false },
  ];

  return (
    <View className="mt-4">
      <CustomText className="text-black/50 mb-6" size={14}>
        Be sure to consider accounts in your co-borrowers name, proceeds from
        the sale of a current home, gifts etc...
      </CustomText>

      <View className="gap-y-3">
        {options.map((opt) => {
          const selected = useAdditionalFunds === opt.value;
          const isYes = opt.value === true;

          return (
            <Pressable
              key={opt.label}
              onPress={() => setUseAdditionalFunds(opt.value)}
              className={cn(
                "p-4 rounded-[20px] bg-white border border-black/10",
                selected ? "border-primary" : "border-black/10",
                isYes && selected ? "h-auto" : "h-[68px]",
              )}
            >
              <View className="flex-row items-center">
                <CustomText className="flex-1 text-base font-medium text-black/80">
                  {opt.label}
                </CustomText>
                <View
                  className={cn(
                    "w-6 h-6 rounded-full border-2 items-center justify-center",
                    selected ? "border-primary" : "border-black/20",
                  )}
                >
                  {selected && (
                    <View className="w-3 h-3 rounded-full bg-primary" />
                  )}
                </View>
              </View>

              {isYes && selected && (
                <View className="mt-4">
                  <CustomText className="text-black/60 text-base leading-6 mb-2" size={14}>
                    Total Amount *
                  </CustomText>
                  <CustomCurrencyInput
                    label=""
                    value={additionalFundsAmount}
                    placeholderNumber="50,000"
                    onChangeValue={setAdditionalFundsAmount}
                    showDot={false}
                  />
                </View>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

export default AdditionalFundsScreen;
