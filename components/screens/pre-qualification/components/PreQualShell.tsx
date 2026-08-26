import { ReactNode } from "react";
import { View } from "react-native";
import { StatusBar } from "expo-status-bar";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import useInsets from "@/hooks/useInsets";
import { cn } from "@/utils/cn";
import CustomKeyBoardView from "@/components/custom/CustomKeyBoardView";

type Props = {
  question: string;
  children: ReactNode;
  onContinue: () => void;
  continueDisabled?: boolean;
  continueLabel?: string;
  questionClassName?: string;
  contentClassName?: string;
};

const PreQualShell = ({
  question,
  children,
  onContinue,
  continueDisabled,
  continueLabel = "Continue",
  questionClassName,
  contentClassName,
}: Props) => {
  const { bottom } = useInsets();

  return (
    <View className="flex-1 bg-white">
      <StatusBar style="dark" />

      <CustomKeyBoardView contentPaddingBottom={bottom + 120} contentClassName="px-4">
        {question?.trim() ? (
          <CustomText
            size={28}
            className={cn("text-black font-bold mt-2", questionClassName)}
          >
            {question}
          </CustomText>
        ) : null}

        <View className={cn("mt-6", contentClassName)}>{children}</View>
      </CustomKeyBoardView>

      <View
        style={{ paddingBottom: Math.max(16, bottom + 16) }}
        className={cn("px-5 pt-4 border-t border-border bg-white")}
      >
        <CustomButton
          label={continueLabel}
          onPress={onContinue}
          disabled={continueDisabled}
          height={56}
          className="mb-0 rounded-[18px]"
          textClassName="font-semibold"
        />
      </View>
    </View>
  );
};

export default PreQualShell;
