import React from "react";
import { View, ScrollView } from "react-native";

export default function ListingInfoSkeleton() {
  return (
    <View className="bg-white pt-6">
      {/* For Sale Badge and Date Skeleton */}
      <View className="px-5 flex-row items-center">
        <View className="w-20 h-6 bg-gray-200 rounded-md" />
        <View className="ml-auto w-16 h-5 bg-gray-100 rounded-md" />
      </View>

      <View className="px-5">
        {/* Price Skeleton */}
        <View className="flex-row items-end gap-3 mt-3">
          <View className="w-48 h-12 bg-gray-200 rounded-lg" />
        </View>

        {/* Address Skeleton */}
        <View className="w-3/4 h-6 bg-gray-100 rounded-md mt-2" />
      </View>

      {/* Stats ScrollView Skeleton */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="mt-6"
        contentContainerStyle={{ gap: 12 }}
        contentContainerClassName="px-5"
      >
        {[...Array(5)].map((_, i) => (
          <View key={i} className="w-[140px] h-[120px] bg-gray-100 rounded-[22px] p-4">
            <View className="w-10 h-10 rounded-full bg-gray-200" />
            <View className="w-20 h-6 bg-gray-200 rounded-md mt-4" />
            <View className="w-16 h-5 bg-gray-200 rounded-md mt-1" />
          </View>
        ))}
      </ScrollView>

      {/* Description Skeleton */}
      <View className="pt-8 px-5">
        <View className="w-32 h-7 bg-gray-200 rounded-md" />
        <View className="w-full h-5 bg-gray-100 rounded-md mt-3" />
        <View className="w-full h-5 bg-gray-100 rounded-md mt-2" />
        <View className="w-2/3 h-5 bg-gray-100 rounded-md mt-2" />
      </View>
    </View>
  );
}
