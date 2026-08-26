import React from "react";
import { View, Pressable } from "react-native";
import CustomText from "@/components/text/CustomText";
import { useSettingModal } from "@/contexts/model-settings";
import { router } from "expo-router";
import CustomButton from "@/components/button/CustomButton";
import DraftOrdersOutlineRounded from "@/assets/icons/DraftOrdersOutlineRounded";

const ExitPropertyPostingModal: React.FC = () => {
  const { modals, closeModal, modalData } = useSettingModal();
  const visible = !!modals?.exitPropertyPostingModal || false;

  const handleClose = () => closeModal("exitPropertyPostingModal");

  const handleExitWithoutSaving = () => {
    const fn =
      modalData?.exitPropertyPostingModal?.onExitWithoutSaving ??
      modalData?.exitPropertyPostingModal?.onNo;
    if (fn) {
      fn();
      handleClose();
      return;
    }
    handleClose();
    router.back();
  };

  const handleSaveDraft = () => {
    const fn =
      modalData?.exitPropertyPostingModal?.onSaveDraft ??
      modalData?.exitPropertyPostingModal?.onYes;
    if (fn) {
      fn();
      handleClose();
      return;
    }
    handleClose();
    router.back();
  };

  

  return (
    <View
      style={{
        display: visible ? "flex" : "none",
      }}
      className="absolute top-0 left-0 bg-white right-0 bottom-0 z-[60] items-center justify-center"
    >
      <Pressable onPress={handleClose} className="absolute inset-0" />

      <View className="w-full max-w-[400px] px-6 items-center">
        <CustomText className="text-black text-center" size={16}>
          Wait, do you still want to exit?
        </CustomText>

        <View className="rounded-full items-center justify-center mt-10">
          <DraftOrdersOutlineRounded size={84} color="#111827" />
        </View>

        <CustomText
          className="text-black text-center font-bold mt-10"
          size={32}
        >
          Save as draft
        </CustomText>

        <CustomText
          className="text-black/50 text-center mt-4 leading-6 px-6"
          size={16}
        >
          Save as draft and continue where you left off later
        </CustomText>

        <View className="w-full mt-12">
          <CustomButton
            label="Save as draft"
            className="mb-3 rounded-[18px]"
            height={56}
            onPress={handleSaveDraft}
          />
          <Pressable
            onPress={handleExitWithoutSaving}
            className="w-full h-[56px] rounded-[18px] bg-[#E5E7EB] items-center justify-center"
          >
            <CustomText size={16} className="text-black font-semibold">
              Exit without saving
            </CustomText>
          </Pressable>
        </View>
      </View>
    </View>
  );
};

export default ExitPropertyPostingModal;
