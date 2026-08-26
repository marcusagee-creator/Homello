import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import RentalApplicationHeader from "@/components/screens/rental-application/RentalApplicationHeader";

export default function RentalApplicationLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <RentalApplicationHeader />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: "slide_from_right",
        }}
      >
        <Stack.Screen name="index"  />
        <Stack.Screen name="employment"  />
        <Stack.Screen name="occupants"  />
        <Stack.Screen name="review"  />
        <Stack.Screen name="rental-history"  />
      </Stack>
    </>
  );
}
