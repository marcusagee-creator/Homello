import React from "react";
import { View } from "react-native";

const PropertyCardSkeleton: React.FC = () => {
  return (
    <View className="flex-1 rounded-[28px] border border-white bg-gray-200 h-full overflow-hidden">
      <View className="flex-1 justify-between p-3">
        {/* Top Badge Skeleton */}
        <View className="flex-row justify-end items-start">
          <View className="rounded-full bg-gray-300 w-10 h-10" />
        </View>

        {/* Bottom Details Skeleton */}
        <View className="gap-1 p-2">
          <View className="flex-row items-center gap-2 mb-2">
            <View className="h-8 w-32 bg-gray-300 rounded-md" />
            <View className="h-6 w-20 bg-gray-100 rounded-md" />
          </View>

          <View className="h-4 w-3/4 bg-gray-300 rounded-md mb-4" />

          <View className="flex-row items-center gap-4">
            <View className="flex-row items-center gap-1">
              <View className="w-4 h-4 rounded-full bg-gray-300" />
              <View className="h-4 w-10 bg-gray-300 rounded-md" />
            </View>
            <View className="flex-row items-center gap-1">
              <View className="w-4 h-4 rounded-full bg-gray-300" />
              <View className="h-4 w-10 bg-gray-300 rounded-md" />
            </View>
            <View className="flex-row items-center gap-1">
              <View className="w-4 h-4 rounded-full bg-gray-300" />
              <View className="h-4 w-16 bg-gray-300 rounded-md" />
            </View>
          </View>
        </View>
      </View>
    </View>
  );
};

export default PropertyCardSkeleton;
