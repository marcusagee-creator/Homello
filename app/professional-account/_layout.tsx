import { Stack } from "expo-router";

export default function ProfessionalAccountLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: "slide_from_right" }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="details" />
      <Stack.Screen name="verification" />
    </Stack>
  );
}
