import React from "react";
import { View } from "react-native";
import useScreenSize from "@/hooks/useScreenSize";

const MapPropertyCardSkeleton: React.FC = () => {
  const { wp } = useScreenSize();
  return (
    <View
      className="flex-row bg-white mr-4 rounded-[16px] p-3 mb-4 shadow-[0_4px_12px_rgba(0,0,0,0.1)] items-center border border-gray-100"
      style={{
        width: wp(87),
      }}
    >
      {/* Image Section Skeleton */}
      <View className="relative w-32 h-32 rounded-2xl overflow-hidden mr-4 bg-gray-200" />

      {/* Details Section Skeleton */}
      <View className="flex-1 justify-center gap-2">
        <View className="flex-row items-center gap-2 mb-1">
          <View className="h-6 w-24 bg-gray-200 rounded-md" />
          <View className="h-4 w-12 bg-gray-100 rounded-md" />
        </View>

        <View className="flex-row items-center gap-3 mt-1 mb-1">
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
            <View className="h-3 w-12 bg-gray-100 rounded-md ml-1" />
          </View>
        </View>

        <View className="mt-1 gap-1">
          <View className="h-3 w-3/4 bg-gray-100 rounded-md" />
          <View className="h-3 w-1/2 bg-gray-100 rounded-md" />
        </View>
      </View>
    </View>
  );
};

export default MapPropertyCardSkeleton;
