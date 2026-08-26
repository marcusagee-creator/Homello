import { Stack } from "expo-router";
export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="select-agent" options={{ headerShown: false }} />
     </Stack>
  );
}
