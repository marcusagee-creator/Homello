import React from "react";
import { View } from "react-native";

const AgentCardSkeleton = () => {
  return (
    <View className="bg-white rounded-[28px] p-4 mb-4 border border-black/[15%] flex-row gap-4">
      {/* Avatar Placeholder */}
      <View className="w-[80px] h-[80px] rounded-full bg-gray-200" />

      <View className="flex-1">
        <View className="flex-row justify-between items-start">
          <View className="gap-2">
            {/* Name Placeholder */}
            <View className="h-5 w-32 bg-gray-200 rounded-md" />
            {/* Agency Placeholder */}
            <View className="h-4 w-24 bg-gray-100 rounded-md" />
          </View>

          {/* Rating Placeholder */}
          <View className="flex-row items-center gap-1">
            <View className="h-4 w-6 bg-gray-200 rounded-md" />
            <View className="w-3 h-3 rounded-full bg-gray-200" />
            <View className="h-4 w-8 bg-gray-100 rounded-md" />
          </View>
        </View>

        {/* Info Lines Placeholder */}
        <View className="mt-3 gap-2">
          {/* Price Range Line */}
          <View className="h-4 w-3/4 bg-gray-100 rounded-md" />
          {/* Sales Lines */}
          <View className="h-4 w-1/2 bg-gray-200 rounded-md" />
          <View className="h-4 w-2/3 bg-gray-100 rounded-md" />
        </View>
      </View>
    </View>
  );
};

export default AgentCardSkeleton;
