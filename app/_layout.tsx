import "react-native-reanimated";

import { SplashScreen, Stack } from "expo-router";
import { useEffect } from "react";
import "../global.css";
import { Providers } from "@/contexts/Providers";
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from "@expo-google-fonts/inter";
import { GoogleSignin } from "@react-native-google-signin/google-signin";
import { Platform } from "react-native";
import LocationPermissionModal from "@/components/modal/LocationPermissionModal";
import ProfileSetupSuccessModal from "@/components/modal/ProfileSetupSuccessModal";
import Loading from "@/components/modal/Loading";
import LenderModal from "@/components/modal/LenderModal";
import OtpVerifaiedModal from "@/components/modal/OtpVerifaiedModal";
import AddLicenseModal from "@/components/modal/AddLicenseModal";
import NetworkStatusBanner from "@/components/network/NetworkStatusBanner";
import AddAddressSearchModal from "@/components/modal/AddAddressSearchModal";

const AppRoutes = () => {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      <Stack.Screen name="(onboarding)" options={{ headerShown: false }} />
      <Stack.Screen name="invite" options={{ headerShown: false }} />
      <Stack.Screen name="signup" options={{ headerShown: false }} />
      <Stack.Screen name="listing/[id]" options={{ headerShown: false }} />
      <Stack.Screen name="notifications" options={{ headerShown: false }} />
      <Stack.Screen name="filters" options={{ headerShown: false }} />
      <Stack.Screen name="lenders/index" options={{ headerShown: false }} />
      <Stack.Screen name="pre-qualification" options={{ headerShown: false }} />
      <Stack.Screen name="post-property" options={{ headerShown: false }} />
      <Stack.Screen name="chat-room/[id]" options={{ headerShown: false }} />
      <Stack.Screen name="tour" options={{ headerShown: false }} />
      <Stack.Screen name="inspection" options={{ headerShown: false }} />
      <Stack.Screen name="contact-agent" options={{ headerShown: false }} />
      <Stack.Screen name="contracts" options={{ headerShown: false }} />
      <Stack.Screen name="leave-review" options={{ headerShown: false }} />
      <Stack.Screen name="lease-agreement" options={{ headerShown: false }} />
      <Stack.Screen
        name="notification-preferences"
        options={{ headerShown: false }}
      />
      <Stack.Screen name="payment-method" options={{ headerShown: false }} />
      <Stack.Screen name="agents" options={{ headerShown: false }} />
      <Stack.Screen name="contractors" options={{ headerShown: false }} />
      <Stack.Screen name="profile" options={{ headerShown: false }} />
      <Stack.Screen name="find-pros" options={{ headerShown: false }} />
      <Stack.Screen name="professional-account" options={{ headerShown: false }} />
      <Stack.Screen name="deals" options={{ headerShown: false }} />
      <Stack.Screen
        name="rental-application"
        options={{ headerShown: false }}
      />
      <Stack.Screen name="security" options={{ headerShown: false }} />
      <Stack.Screen name="add-social-media" options={{ headerShown: false }} />
      <Stack.Screen name="update-profile" options={{ headerShown: false }} />
      <Stack.Screen name="verify-phone" options={{ headerShown: false }} />
      <Stack.Screen name="furniture-preview" options={{ headerShown: false }} />
      <Stack.Screen name="my-furniture-designs" options={{ headerShown: false }} />
      <Stack.Screen name="background-eraser" options={{ headerShown: false }} />
    </Stack>
  );
};

// Keep the native splash screen visible while loading fonts
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
    const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;

    if (Platform.OS === "ios") {
      if (!iosClientId) return;
      GoogleSignin.configure({ iosClientId });
      return;
    }

    if (!webClientId) return;
    GoogleSignin.configure({ webClientId });
  }, []);

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <Providers>
      <AppRoutes />
      <LocationPermissionModal />
      <ProfileSetupSuccessModal />
      <Loading />
      <LenderModal />
      <OtpVerifaiedModal />
      <AddLicenseModal />
      <AddAddressSearchModal />
      <NetworkStatusBanner />
    </Providers>
  );
}
