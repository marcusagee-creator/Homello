import React from "react";
import { View } from "react-native";

const SavedPropertyItemSkeleton: React.FC = () => {
  return (
    <View className="flex-row bg-white rounded-[32px] p-4 mb-4 shadow-[0px_4px_20px_rgba(0,0,0,0.08)] border border-gray-100 items-center">
      {/* Image Section Skeleton */}
      <View className="w-28 h-40 rounded-[28px] bg-gray-200 mr-5 shadow-sm" />

      {/* Details Section Skeleton */}
      <View className="flex-1 ml-4">
        {/* Price Row Skeleton */}
        <View className="flex-row justify-between items-start mb-2">
          <View className="h-6 w-24 bg-gray-200 rounded-md" />
        </View>

        {/* Specs Row Skeleton (Bd, Ba, Sqft) */}
        <View className="flex-row items-center gap-3 mt-1 mb-3">
          <View className="flex-row items-center">
            <View className="w-4 h-4 rounded-full bg-gray-200" />
            <View className="h-3 w-8 bg-gray-100 rounded-md ml-1" />
          </View>
          <View className="flex-row items-center">
            <View className="w-4 h-4 rounded-full bg-gray-200" />
            <View className="h-3 w-8 bg-gray-100 rounded-md ml-1" />
          </View>
          <View className="flex-row items-center">
            <View className="w-4 h-4 rounded-full bg-gray-200" />
            <View className="h-3 w-16 bg-gray-100 rounded-md ml-1" />
          </View>
        </View>

        {/* Address Skeletons */}
        <View className="mt-2 gap-2">
          <View className="h-3 w-3/4 bg-gray-100 rounded-md" />
          <View className="h-3 w-1/2 bg-gray-100 rounded-md" />
        </View>
      </View>
    </View>
  );
};

export default SavedPropertyItemSkeleton;
