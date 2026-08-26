import { Stack } from "expo-router";

export default function OnboardingLayout() {
  return (
    <>
      <Stack screenOptions={{ animation: "none" }}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="preferences" options={{ headerShown: false }} />
        <Stack.Screen name="location" options={{ headerShown: false }} />
        <Stack.Screen name="verify-phone" options={{ headerShown: false }} />
        <Stack.Screen name="phone-verified" options={{ headerShown: false }} />
        <Stack.Screen name="update-profile" options={{ headerShown: false }} />
        <Stack.Screen name="profile-pending" options={{ headerShown: false }} />
        <Stack.Screen name="professional-role" options={{ headerShown: false }} />
        <Stack.Screen name="professional-details" options={{ headerShown: false }} />
        <Stack.Screen name="professional-verification" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}
