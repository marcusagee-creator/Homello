import { View } from "react-native";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import useScreenSize from "@/hooks/useScreenSize";
import ConfirmIcon from "@/assets/icons/ConfirmIcon";
import { StatusBar } from "expo-status-bar";

const ResetSuccessScreen = () => {
  const { hp } = useScreenSize();

  return (
    <View className="flex-1 justify-center bg-white">
      <StatusBar style="dark" />

      <View className="px-5 mt-8 items-center">
        <CustomText
          size={28}
          className=" text-center font-semibold tracking-[-0.5px] "
        >
          Password changed successfully
        </CustomText>
        <CustomText size={14} className=" text-black/70 mt-2">
          Proceed to login
        </CustomText>

        <View className="w-[120px] h-[120px] rounded-full overflow-hidden items-center justify-center mt-8">
          <LinearGradient
            colors={["#0047FF", "#3B82F6"]}
            style={{ width: "100%", height: "100%" }}
          />
          <View className="absolute inset-0 items-center justify-center">
            <ConfirmIcon size={44} color="#FFFFFF" />
          </View>
        </View>
        <CustomButton
          label="Proceed to login"
          className="mt-8"
          onPress={() => router.replace("/(auth)/sign-in")}
        />
      </View>
    </View>
  );
};

export default ResetSuccessScreen;
