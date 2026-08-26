import React from "react";
import { View, Pressable } from "react-native";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import { useSettingModal } from "@/contexts/model-settings";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import useInsets from "@/hooks/useInsets";
import ConfirmIcon from "@/assets/icons/ConfirmIcon";

const BasicSuccessModal: React.FC = () => {
  const { modals, closeModal, modalData } = useSettingModal();
  const visible = !!modals?.basicSuccessModal || false;
  const { bottom } = useInsets();

  const data = (modalData?.basicSuccessModal ?? {}) as {
    topLabel?: string;
    title?: string;
    message?: string;
    buttonLabel?: string;
    onProceed?: () => void;
    onClose?: () => void;
    closeOnBackdrop?: boolean;
    showHandle?: boolean;
    showIcon?: boolean;
    icon?: React.ReactNode;
    iconGradientColors?: [string, string];
    buttonClassName?: string;
    buttonTextClassName?: string;
    buttonHeight?: number;
  };

  const title = data.title ?? "Profile Setup completed";
  const message = data.message ?? "Proceed to your dashboard";
  const buttonLabel = data.buttonLabel ?? "Proceed to dashboard";
  const closeOnBackdrop = data.closeOnBackdrop ?? true;
  const showHandle = data.showHandle ?? true;
  const showIcon = data.showIcon ?? true;

  const handleClose = () => {
    if (data.onClose) data.onClose();
    closeModal("basicSuccessModal");
  };
  const handleProceed = () => {
    if (data.onProceed) data.onProceed();
    handleClose();
  };

  return (
    <View
      style={{
        display: visible ? "flex" : "none",
        paddingBottom: bottom + 10,
        paddingHorizontal: 10,
      }}
      className="absolute top-0 left-0 right-0 bottom-0 z-[60] items-center justify-end"
    >
      <BlurView
        intensity={25}
        tint="dark"
        style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0 }}
        pointerEvents="none"
      />
      <Pressable
        onPress={closeOnBackdrop ? handleClose : undefined}
        className="absolute inset-0 bg-black/30"
      />

      <View className="w-[100%] max-w-[460px] rounded-[40px] bg-white px-6 pt-6 pb-8">
        {showHandle ? (
          <View className="items-center">
            <View className="w-16 h-1 rounded-full bg-[#111111]/30" />
          </View>
        ) : null}

        <View className="mt-4 items-center">
          {data.topLabel ? (
            <CustomText size={14} className="text-black/70 tracking-tight">
              {data.topLabel}
            </CustomText>
          ) : null}
          <CustomText
            size={26}
            className="font-semibold mt-2  max-w-[70%] text-center tracking-tight"
          >
            {title}
          </CustomText>
          <CustomText
            size={14}
            className="text-black/60 tracking-tight mt-4"
            align="center"
          >
            {message}
          </CustomText>

          {showIcon ? (
            <View className="mt-10 items-center">
              <View className="w-[80px] h-[80px] rounded-full overflow-hidden items-center justify-center">
                <LinearGradient
                  colors={data.iconGradientColors ?? ["#3B82F6", "#0047FF"]}
                  style={{ width: "100%", height: "100%" }}
                />
                <View className="absolute inset-0 items-center justify-center">
                  {data.icon ?? <ConfirmIcon size={44} color="#FFFFFF" />}
                </View>
              </View>
            </View>
          ) : null}
        </View>

        <View className="mt-6">
          <CustomButton
            label={buttonLabel}
            onPress={handleProceed}
            height={data.buttonHeight}
            className={data.buttonClassName}
            textClassName={data.buttonTextClassName ?? "font-normal"}
          />
        </View>
      </View>
    </View>
  );
};

export default BasicSuccessModal;
