import { Stack } from "expo-router";

export default function InspectionLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="schedule" options={{ headerShown: false }} />
      <Stack.Screen name="time" options={{ headerShown: false }} />
      <Stack.Screen name="confirm" options={{ headerShown: false }} />
      <Stack.Screen name="report" options={{ headerShown: false }} />
      <Stack.Screen name="findings" options={{ headerShown: false }} />
      <Stack.Screen name="repairs/index" options={{ headerShown: false }} />
      <Stack.Screen name="repairs/[id]/quotes" options={{ headerShown: false }} />
      <Stack.Screen name="repairs/[id]/compare" options={{ headerShown: false }} />
      <Stack.Screen name="repairs/[id]/schedule" options={{ headerShown: false }} />
      <Stack.Screen name="repairs/[id]/complete" options={{ headerShown: false }} />
      <Stack.Screen name="contractor-quotes" options={{ headerShown: false }} />
      <Stack.Screen name="provider-appointments" options={{ headerShown: false }} />
    </Stack>
  );
}
