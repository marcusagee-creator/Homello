import React from "react";
import { View } from "react-native";

export default function HomeDetailsAccordionSkeleton() {
  return (
    <View className="px-5 pt-8">
      {/* Title Skeleton */}
      <View className="w-40 h-7 bg-gray-200 rounded-md" />

      <View className="mt-4 rounded-[20px] overflow-hidden border border-black/10 bg-white">
        {[...Array(5)].map((_, idx) => (
          <View
            key={idx}
            className={`px-4 py-4 flex-row items-center justify-between ${
              idx === 0 ? "" : "border-t border-black/10"
            }`}
          >
            <View className="flex-row items-center gap-3">
              <View className="w-5 h-5 rounded-full bg-gray-200" />
              <View className="w-32 h-5 bg-gray-100 rounded-md" />
            </View>
            <View className="w-5 h-5 bg-gray-100 rounded-md" />
          </View>
        ))}
      </View>
    </View>
  );
}
