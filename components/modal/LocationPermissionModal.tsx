import React from "react";
import { View, Pressable, Platform } from "react-native";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import { useSettingModal } from "@/contexts/model-settings";
import { BlurView } from "expo-blur";
import useInsets from "@/hooks/useInsets";
import { Image } from "expo-image";
import { useOnboardingStore } from "@/store/useOnboardingStore";
import * as Location from "expo-location";
import Toast from "react-native-toast-message";

const LocationPermissionModal: React.FC = () => {
  const { modals, closeModal, modalData } = useSettingModal();
  const visible = !!modals?.locationPermissionModal || false;
  const { bottom } = useInsets();
  const setLocationPermission = useOnboardingStore(
    (s) => s.setLocationPermission,
  );

  const handleClose = () => closeModal("locationPermissionModal");
  const handleAllow = async () => {
    try {
      const existing = await Location.getForegroundPermissionsAsync();
      let status = existing.status;
      if (status !== "granted") {
        const req = await Location.requestForegroundPermissionsAsync();
        status = req.status;
      }
      if (status !== "granted") {
        Toast.show({
          type: "error",
          text1: "Permission denied",
          text2: "Location access was not granted",
        });
        setLocationPermission("skipped");
        handleClose();
        return;
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const { latitude, longitude } = pos.coords;
      const places = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });
      const place = places?.[0];
      const city = place?.city || place?.subregion || "";
      const state = place?.region || "";
      const streetNumber = place?.streetNumber || "";
      const route = place?.street || "";
      const address =
        [city, state || place?.country].filter(Boolean).join(", ") ||
        "Current Location";
      if (modalData?.locationPermissionModal?.onResult) {
        modalData.locationPermissionModal.onResult({
          address,
          city: city || undefined,
          state: state || undefined,
          streetNumber: streetNumber || undefined,
          route: route || undefined,
          coords: { lat: latitude, lng: longitude },
        });
      }
      setLocationPermission("allowed");
      console.log("location permission allowed");
      setTimeout(() => handleClose(), Platform.OS === "android" ? 200 : 0);
    } catch (err: any) {
      console.log(err, "location permission error");
      handleClose();
    }
  };

  return (
    <View
      style={{
        display: visible ? "flex" : "none",
        paddingBottom: bottom + 10,
        paddingHorizontal: 10,
      }}
      className="absolute  top-0 left-0 right-0 bottom-0 z-[60] items-center justify-end"
    >
      <BlurView
        intensity={25}
        tint="dark"
        style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0 }}
        pointerEvents="none"
      />
      <View
        className="absolute inset-0 bg-black/30"
      />

      <View className="w-[100%] max-w-[460px] rounded-[40px]  bg-white px-6 pt-6 pb-8 ">
        <View className="items-center">
          <View className="w-16 h-1 rounded-full bg-[#111111]/30" />
        </View>

        <View className="mt-4 items-center">
          <CustomText size={14} className="text-black tracking-tight">
            Grant Permission
          </CustomText>
          <CustomText size={26} className="font-semibold mt-5 tracking-tight">
            Enable Location
          </CustomText>
          <CustomText
            size={14}
            className="text-black/60 w-[60%] tracking-tight mt-2"
            align="center"
          >
            Homello wants to access your approximate location
          </CustomText>

          <View className="mt-6 items-center">
            <View className="w-[120px] h-[120px] rounded-full overflow-hidden items-center justify-center bg-[#EBEDF0]">
              <Image
                source={require("@/assets/images/streamline-kameleon-color_house-location.png")}
                style={{ width: 100, height: 100 }}
                contentFit="contain"
              />
            </View>
          </View>
        </View>

        <View className="mt-6">
          <CustomButton
            label="Continue"
            onPress={handleAllow}
            className="mb-0"
            textClassName="  font-normal"
          />
        </View>
      </View>
    </View>
  );
};

export default LocationPermissionModal;
