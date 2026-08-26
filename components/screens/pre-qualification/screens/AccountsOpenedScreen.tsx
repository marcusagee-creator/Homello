import { View } from "react-native";
import CustomText from "@/components/text/CustomText";
import { usePreQualificationStore } from "@/store/usePreQualificationStore";
import PreQualCheckboxRow from "../components/PreQualCheckboxRow";
import CustomCurrencyInput from "@/components/input/CustomCurrencyInput";
import { cn } from "@/utils/cn";

const OPTIONS = [
  {
    label: "Checkings or Savings",
    value: "checkings_savings",
    balanceKey: "checkingsSavingsBalance",
    setBalanceKey: "setCheckingsSavingsBalance",
  },
  {
    label: "Brokerage (Stocks, bonds etc)",
    value: "brokerage",
    balanceKey: "brokerageBalance",
    setBalanceKey: "setBrokerageBalance",
  },
] as const;

const AccountsOpenedScreen = () => {
  const openedAccounts = usePreQualificationStore((s) => s.openedAccounts);
  const setOpenedAccounts = usePreQualificationStore(
    (s) => s.setOpenedAccounts,
  );
  const checkingsSavingsBalance = usePreQualificationStore(
    (s) => s.checkingsSavingsBalance,
  );
  const setCheckingsSavingsBalance = usePreQualificationStore(
    (s) => s.setCheckingsSavingsBalance,
  );
  const brokerageBalance = usePreQualificationStore((s) => s.brokerageBalance);
  const setBrokerageBalance = usePreQualificationStore(
    (s) => s.setBrokerageBalance,
  );

  const toggleAccount = (value: string) => {
    if (openedAccounts.includes(value)) {
      setOpenedAccounts(openedAccounts.filter((s) => s !== value));
    } else {
      setOpenedAccounts([...openedAccounts, value]);
    }
  };

  return (
    <View className="mt-4">
      <CustomText className="text-black/50 mb-6" size={14}>
        Let us know which account types you have and the total balance for each.
        It’s okay to estimate. And don’t worry, you won’t have to use all of it
        to buy your home.
      </CustomText>

      <View className="gap-y-3">
        {OPTIONS.map((opt) => {
          const isSelected = openedAccounts.includes(opt.value);
          const balanceValue =
            opt.value === "checkings_savings"
              ? checkingsSavingsBalance
              : brokerageBalance;
          const onBalanceChange =
            opt.value === "checkings_savings"
              ? setCheckingsSavingsBalance
              : setBrokerageBalance;

          return (
            <View
              key={opt.value}
              className={cn(
                "rounded-[20px] border bg-white",
                isSelected ? "border-primary" : "border-black/10",
              )}
            >
              <PreQualCheckboxRow
                label={opt.label}
                selected={isSelected}
                onPress={() => toggleAccount(opt.value)}
                containerClassName="border-0"
              />
              {isSelected && (
                <View className="px-4 pb-4">
                  <CustomText
                    className="text-black/60 text-base leading-6 mb-2"
                    size={14}
                  >
                    Combined balance *
                  </CustomText>
                  <CustomCurrencyInput
                    label=""
                    value={balanceValue}
                    onChangeValue={onBalanceChange}
                    showDot={false}
                    containerClassName="bg-white border-black/10"
                  />
                </View>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
};

export default AccountsOpenedScreen;
