import { Stack } from "expo-router";

export default function ContractorsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="select-contractor" />
    </Stack>
  );
}
