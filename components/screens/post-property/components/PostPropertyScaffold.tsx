import React, { ReactNode } from "react";
import { Pressable, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { router } from "expo-router";
import BackIcon from "@/assets/icons/BackIcon";
import CustomText from "@/components/text/CustomText";
import useInsets from "@/hooks/useInsets";
import PostPropertyProgress from "./PostPropertyProgress";
import { cn } from "@/utils/cn";
import CustomKeyBoardView from "@/components/custom/CustomKeyBoardView";

type Props = {
  title: string;
  headerSubtitle?: string;
  stepLabel?: string;
  step?: number;
  totalSteps?: number;
  children: ReactNode;
  bottom?: ReactNode;
  onBack?: () => void;
  showProgress?: boolean;
};

const PostPropertyScaffold = ({
  title,
  headerSubtitle,
  stepLabel,
  step,
  totalSteps,
  children,
  bottom,
  onBack,
  showProgress = true,
}: Props) => {
  const { top, bottom: insetBottom } = useInsets();

  return (
    <View className="flex-1 bg-white">
      <StatusBar style="dark" />

      <View style={{ paddingTop: top + 10 }} className="px-5 pb-2 bg-white">
        <View className="flex-row items-center gap-4">
          <Pressable
            onPress={onBack ?? (() => router.back())}
            className="w-[48px] h-[48px] rounded-full border border-black/10 items-center justify-center bg-white"
          >
            <BackIcon />
          </Pressable>

          <CustomText size={14} className="flex-1 text-start">
            {title}
          </CustomText>
        </View>

        {stepLabel ? (
          <CustomText size={14} className="text-black/60 mt-4">
            {stepLabel}
          </CustomText>
        ) : null}

        {headerSubtitle ? (
          <CustomText size={32} className="text-black font-bold mt-2">
            {headerSubtitle}
          </CustomText>
        ) : null}

        {showProgress &&
        typeof step === "number" &&
        typeof totalSteps === "number" ? (
          <PostPropertyProgress step={step} total={totalSteps} />
        ) : null}
      </View>

      <CustomKeyBoardView
        contentPaddingBottom={insetBottom + (bottom ? 120 : 24)}
        contentClassName="px-4"
      >
        <View className={cn("flex-1")}>{children}</View>
      </CustomKeyBoardView>

      {bottom ? (
        <View
          style={{ paddingBottom: Math.max(16, insetBottom + 16) }}
          className="px-5 pt-4 border-t border-border bg-white"
        >
          {bottom}
        </View>
      ) : null}
    </View>
  );
};

export default PostPropertyScaffold;
