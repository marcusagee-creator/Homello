import React from "react";
import { View } from "react-native";

const ChatItemSkeleton = () => {
  return (
    <View className="flex-row items-center p-4 border-b border-black/10 bg-white">
      {/* Avatar Skeleton */}
      <View className="w-[56px] h-[56px] rounded-full bg-gray-200" />

      <View className="flex-1 ml-4 justify-center">
        {/* Name and Date Row Skeleton */}
        <View className="flex-row justify-between items-center mb-2">
          <View className="h-4 w-1/3 bg-gray-200 rounded-md" />
          <View className="h-3 w-12 bg-gray-100 rounded-md" />
        </View>

        {/* Message Row Skeleton */}
        <View className="flex-row justify-between items-center">
          <View className="h-3 w-3/4 bg-gray-100 rounded-md" />
          {/* Optional: Unread badge skeleton if needed, but usually we don't show it for loading */}
        </View>
      </View>
    </View>
  );
};

export default ChatItemSkeleton;
