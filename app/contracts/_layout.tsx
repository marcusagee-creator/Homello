import { Stack } from "expo-router";

export default function ContractsLayout() {
  return (
    <Stack>
      <Stack.Screen name="[contractId]" options={{ headerShown: false }} />
    </Stack>
  );
}
