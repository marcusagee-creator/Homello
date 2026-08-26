import { Redirect, type Href } from "expo-router";
import useUserRedirectTarget from "@/hooks/useUserRedirectTarget";
import { APP_DEFAULT_PATH, APP_AUTH_DEFAULT_PATH } from "@/utils/config";
import { Image } from "expo-image";
import { View } from "react-native";

export default function Index() {
  const { isAuthenticated, isGuest, target } = useUserRedirectTarget({
    isGuestPath: true,
    isOnboardingPath: false,
  });

  if (isAuthenticated === undefined && isGuest === undefined) {
    return (
      <View className="flex-1 h-full w-full  top-0 right-0 z-[55]  justify-center items-center">
        <View className=" bg-white h-full w-full  flex-col justify-center items-center">
          <Image
            source={require("@/assets/images/image-50.png")}
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 0,
              bottom: 0,
              width: "100%",
              height: "100%",
            }}
            contentFit="cover"
          />
          <Image
            source={require("@/assets/logo/logo.png")}
            style={{ width: 140, height: 140 }}
            contentFit="contain"
          />
        </View>
      </View>
    );
  }

  if (isGuest) {
    return <Redirect href={APP_AUTH_DEFAULT_PATH} />;
  }

  if (!isAuthenticated) {
    return <Redirect href={APP_DEFAULT_PATH} />;
  }

  if (target) {
    // return <Redirect href={"/agents/select-agent"} />;
    return <Redirect href={target as unknown as Href} />;
  }


  return null
}
