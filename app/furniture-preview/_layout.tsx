import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="[propertyId]" options={{ headerShown: false }} />
    </Stack>
  );
}
