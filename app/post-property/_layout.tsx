import ExitPropertyPostingModal from "@/components/modal/ExitPropertyPostingModal";
import { Stack } from "expo-router";

export default function PostPropertyLayout() {
  return (
<>
    <Stack screenOptions={{ headerShown: false, animation: "none" }}>
      <Stack.Screen name="confirm-address" />
      <Stack.Screen name="basic-details" />
      <Stack.Screen name="location" />
      <Stack.Screen name="features" />
      <Stack.Screen name="photos" />
    </Stack>
    <ExitPropertyPostingModal />
    </>
  );
}
