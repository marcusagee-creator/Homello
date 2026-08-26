import React from "react";
import { View, Pressable } from "react-native";
import CustomText from "@/components/text/CustomText";
import { useSettingModal } from "@/contexts/model-settings";
import CarbonFinanceIcon from "@/assets/icons/CarbonFinanceIcon";
import { router } from "expo-router";

const LenderModal: React.FC = () => {
  const { modals, closeModal, modalData } = useSettingModal();
  const visible = !!modals?.lenderModal || false;

  const handleClose = () => closeModal("lenderModal");

  const handleNo = () => {
    handleClose();
  };

  const handleYes = () => {
    const propertyId = modalData?.lenderModal?.propertyId;

    if (modalData?.lenderModal?.onYes) {
      modalData.lenderModal.onYes();
    } else {
      router.navigate({
        pathname: "/lenders",
        params: {
          propertyId: propertyId as string,
        }
      });
    }

    handleClose();
  };

  return (
    <View
      style={{
        display: visible ? "flex" : "none",
      }}
      className="absolute top-0 left-0 bg-white right-0 bottom-0 z-[60] items-center justify-center "
    >
      <Pressable onPress={handleClose} className="absolute inset-0" />

      <View className="w-full max-w-[400px]  rounded-[24px] overflow-hidden">
        {/* Content */}
        <View className="px-6 pt-12 pb-10 items-center">
          <CustomText
            className=" font-bold text-center text-black mb-3"
            size={26}
          >
            Wait! Do you need a Lender?
          </CustomText>

          <CustomText className="text-[15px] text-black/60 text-center mb-10 leading-6 px-4">
            Do you need financing support to buy your next dream house
          </CustomText>

          <CarbonFinanceIcon size={100} />
        </View>

        {/* Buttons */}
        <View className="flex-row items-center justify-between p-6 border-t border-gray-200 gap-4">
          <Pressable
            onPress={handleNo}
            className="flex-1 h-[54px] rounded-[16px] border border-gray-300 items-center justify-center bg-white"
          >
            <CustomText className="text-[16px] font-semibold text-black">
              No
            </CustomText>
          </Pressable>

          <Pressable
            onPress={handleYes}
            className="flex-1 h-[54px] rounded-[16px] items-center justify-center bg-primary"
          >
            <CustomText className="text-[16px] font-semibold text-white">
              Yes
            </CustomText>
          </Pressable>
        </View>
      </View>
    </View>
  );
};

export default LenderModal;
