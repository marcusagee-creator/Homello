import { View, Pressable } from "react-native";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import { useSettingModal } from "@/contexts/model-settings";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import useInsets from "@/hooks/useInsets";
import ConfirmIcon from "@/assets/icons/ConfirmIcon";

const OtpVerifaiedModal: React.FC = () => {
  const { modals, closeModal, modalData } = useSettingModal();
  const visible = !!modals?.otpVerifaiedModal || false;
  const { bottom } = useInsets();

  const handleClose = () => closeModal("otpVerifaiedModal");
  const handleProceed = () => {
    if (modalData?.otpVerifaiedModal?.onProceed) {
      modalData.otpVerifaiedModal.onProceed();
    }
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
        onPress={handleClose}
        className="absolute inset-0 bg-black/30"
      />

      <View className="w-[100%] max-w-[460px] rounded-[40px] bg-white px-6 pt-6 pb-8">
        <View className="items-center">
          <View className="w-16 h-1 rounded-full bg-[#111111]/30" />
        </View>

        <View className="mt-4 items-center">
          <CustomText size={14} className="text-black/70 tracking-tight">
            Get pre-qualified
          </CustomText>
          <CustomText
            size={26}
            className="font-semibold mt-2  max-w-[70%] text-center tracking-tight"
          >
            OTP verified{"\n"}Successfully
          </CustomText>
          <CustomText
            size={14}
            className="text-black/60 tracking-tight mt-4"
            align="center"
          >
            Your request has been recorded please proceed by selecting
            corresponding lender
          </CustomText>

          <View className="mt-10 items-center">
            <View className="w-[80px] h-[80px] rounded-full overflow-hidden items-center justify-center">
              <LinearGradient
                colors={["#3B82F6", "#0047FF"]}
                style={{ width: "100%", height: "100%" }}
              />
              <View className="absolute inset-0 items-center justify-center">
                <ConfirmIcon size={44} color="#FFFFFF" />
              </View>
            </View>
          </View>
        </View>

        <View className="mt-6">
          <CustomButton
            label="Submit Prequalification Request"
            onPress={handleProceed}
            textClassName="font-normal"
          />
        </View>
      </View>
    </View>
  );
};

export default OtpVerifaiedModal;
