import React from "react";
import { View } from "react-native";

const PropertyListItemSkeleton: React.FC = () => {
  return (
    <View className="mb-6 bg-white">
      {/* Image Section Skeleton */}
      <View className="relative h-64 w-full rounded-[16px] overflow-hidden mb-3 bg-gray-200" />

      {/* Details Section Skeleton */}
      <View className="px-1">
        {/* Price Row Skeleton */}
        <View className="flex-row items-center gap-2 mb-2">
          <View className="h-7 w-32 bg-gray-200 rounded-md" />
          <View className="h-6 w-20 bg-gray-100 rounded-md" />
        </View>

        {/* Specs Row Skeleton (Beds, Baths, Showers) */}
        <View className="flex-row items-center gap-4 mb-3">
          <View className="flex-row items-center gap-1.5">
            <View className="w-4 h-4 rounded-full bg-gray-200" />
            <View className="h-4 w-12 bg-gray-100 rounded-md" />
          </View>
          <View className="flex-row items-center gap-1.5">
            <View className="w-4 h-4 rounded-full bg-gray-200" />
            <View className="h-4 w-12 bg-gray-100 rounded-md" />
          </View>
          <View className="flex-row items-center gap-1.5">
            <View className="w-4 h-4 rounded-full bg-gray-200" />
            <View className="h-4 w-12 bg-gray-100 rounded-md" />
          </View>
        </View>

        {/* Address Skeleton */}
        <View className="h-4 w-3/4 bg-gray-100 rounded-md mb-2" />
        <View className="h-4 w-1/2 bg-gray-100 rounded-md" />

        {/* Why this match Skeleton */}
        <View className="bg-gray-50 p-4 rounded-[16px] px-10 mt-4">
          <View className="h-3 w-24 bg-gray-200 rounded-md mb-3" />
          <View className="flex-row items-center mb-2">
            <View className="w-1.5 h-1.5 rounded-full bg-gray-200 mr-2" />
            <View className="h-2 w-32 bg-gray-100 rounded-md" />
          </View>
          <View className="flex-row items-center">
            <View className="w-1.5 h-1.5 rounded-full bg-gray-200 mr-2" />
            <View className="h-2 w-40 bg-gray-100 rounded-md" />
          </View>
        </View>
      </View>
    </View>
  );
};

export default PropertyListItemSkeleton;
