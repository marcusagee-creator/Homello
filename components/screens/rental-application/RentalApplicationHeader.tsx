import React from "react";
import { View, Pressable } from "react-native";
import { router, useSegments } from "expo-router";
import useInsets from "@/hooks/useInsets";
import BackIcon from "@/assets/icons/BackIcon";
import CustomText from "@/components/text/CustomText";
import { cn } from "@/utils/cn";

const STEPS = [
  { name: "rental-application", title: "Personal information" },
  { name: "employment", title: "Employment & Income" },
  { name: "rental-history", title: "Rental History" },
  { name: "occupants", title: "Occupants & documents" },
  { name: "review", title: "Review & Submit" },
];

export default function RentalApplicationHeader() {
  const { top } = useInsets();
  const segments = useSegments();

  // segments will be like ["(tabs)", "rental-application", "employment"]
  // or ["rental-application", "employment"]
  const currentPath = segments[segments.length - 1];
  const stepIndex = STEPS.findIndex((s) => s.name === currentPath);

  if (stepIndex === -1) return null;

  const currentStep = stepIndex + 1;
  const totalSteps = STEPS.length;
  const { title } = STEPS[stepIndex];

  return (
    <View
      style={{
        paddingTop: top + 10,
      }}
      className="px-5 bg-white"
    >
      <View className="flex-row items-center">
        <Pressable
          onPress={() => router.back()}
          className="w-[48px] h-[48px] rounded-full border border-black/10 items-center justify-center"
        >
          <BackIcon />
        </Pressable>
        <CustomText size={16} className="ml-3 tracking-tight text-black">
          Step: {currentStep} {title}
        </CustomText>
      </View>

      {/* Progress Bar */}
      <View className="mt-4 flex-row h-[5px] gap-2 rounded-full overflow-hidden">
        {Array.from({ length: totalSteps }).map((_, i) => (
          <View
            key={i}
            className={cn(
              "h-full flex-1 rounded-full",
              i + 1 <= currentStep ? "bg-primary" : "bg-[#E5E7EB]",
            )}
          />
        ))}
      </View>
    </View>
  );
}
