import React from "react";
import { View } from "react-native";

export default function ListingMapSectionSkeleton() {
  return (
    <View className="px-5 pt-8">
      <View className="mt-4 rounded-[20px] overflow-hidden h-60 bg-gray-100 relative">
        {/* Map Background Skeleton */}
        <View className="flex-1 bg-gray-200" />

        {/* Floating Address Bar Skeleton */}
        <View className="absolute bottom-3 left-3 right-3 h-14 rounded-full bg-white/90 border border-black/5 flex-row items-center px-5">
          <View className="flex-1 h-5 bg-gray-200 rounded-md" />
          <View className="ml-4 w-24 h-5 bg-gray-300 rounded-md" />
        </View>
      </View>
    </View>
  );
}
