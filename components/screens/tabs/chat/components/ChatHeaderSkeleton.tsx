import React from "react";
import { View } from "react-native";

const ChatHeaderSkeleton = () => {
  return (
    <View className="flex-row items-center px-5 pt-4 pb-4 bg-white">
      {/* Back Button Skeleton */}
      <View className="w-10 h-10 rounded-full bg-gray-200 mr-4" />
      
      {/* Title Skeleton */}
      <View className="h-6 w-1/3 bg-gray-200 rounded-md" />
    </View>
  );
};

export default ChatHeaderSkeleton;
