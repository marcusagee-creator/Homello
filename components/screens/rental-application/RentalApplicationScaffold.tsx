import React from "react";
import { View } from "react-native";
import useInsets from "@/hooks/useInsets";
import useScreenSize from "@/hooks/useScreenSize";
import CustomButton from "@/components/button/CustomButton";
import CustomKeyBoardView from "@/components/custom/CustomKeyBoardView";
import { cn } from "@/utils/cn";

type Props = {
  onNext?: () => void;
  onSaveLater?: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
  nextLoading?: boolean;
  children: React.ReactNode;
  showSaveLater?: boolean;
  contentContainerClassName?: string;
  scrollEnabled?: boolean;
};

export default function RentalApplicationScaffold({
  onNext,
  onSaveLater,
  nextLabel = "Next",
  nextDisabled = false,
  nextLoading = false,
  children,
  showSaveLater = true,
  contentContainerClassName,
  scrollEnabled = true,
}: Props) {
  const { bottom } = useInsets();
  const { hp } = useScreenSize();

  return (
    <View className="flex-1 bg-white">
      <CustomKeyBoardView className="flex-1 px-5" scrollEnabled={scrollEnabled}>
        <View className={cn("mt-10", contentContainerClassName)}>
          {children}
        </View>
      </CustomKeyBoardView>

      {/* Footer Buttons */}
      <View
        style={{ paddingBottom: bottom + hp(2) }}
        className="px-5 flex-row gap-3 pt-4 border-t border-black/5"
      >
        {showSaveLater && (
          <CustomButton
            label="Save & Continue later"
            className="flex-1 bg-transparent border border-black/10"
            textClassName="text-black/60"
            onPress={onSaveLater}
          textSize={14}

          />
        )}
        <CustomButton
          label={nextLabel}
          className={cn("flex-1", !showSaveLater && "w-full")}
          onPress={onNext}
          disabled={nextDisabled}
          loading={nextLoading}
          textSize={14}
        />
      </View>
    </View>
  );
}
