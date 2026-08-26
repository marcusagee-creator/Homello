import React from "react";
import { View } from "react-native";

const LenderCardSkeleton = () => {
  return (
    <View className="bg-white rounded-[16px] border border-[#D6E4FF] p-5 mb-5">
      {/* Badge Placeholder (Optional) */}
      <View className="absolute right-0 top-0 bg-gray-100 px-4 py-2 rounded-bl-[12px] rounded-tr-[12px] w-24 h-8" />

      {/* Header: Icon and Name */}
      <View className="flex-row items-center gap-3">
        <View className="w-[30px] h-[30px] rounded-[10px] bg-gray-200" />
        <View className="h-4 w-32 bg-gray-100 rounded-md" />
      </View>

      {/* Region Placeholder */}
      <View className="h-6 w-3/4 bg-gray-200 rounded-md mt-5" />

      {/* Approval & Closing Rate */}
      <View className="flex-row items-center mt-3 gap-2">
        <View className="h-4 w-24 bg-gray-100 rounded-md" />
        <View className="h-4 w-20 bg-gray-200 rounded-md" />
      </View>

      {/* Separator */}
      <View className="h-[1px] bg-[#E5E7EB] my-6" />

      {/* Stars & Reviews Count */}
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-1">
          {Array.from({ length: 5 }).map((_, i) => (
            <View
              key={`star-skeleton-${i}`}
              className="w-4 h-4 rounded-full bg-gray-200"
            />
          ))}
        </View>
        <View className="h-4 w-10 bg-gray-100 rounded-md" />
      </View>

      {/* Avg Processing Day */}
      <View className="flex-row items-center justify-between mt-5">
        <View className="h-4 w-32 bg-gray-100 rounded-md" />
        <View className="h-4 w-16 bg-gray-200 rounded-md" />
      </View>

      {/* Buttons */}
      <View className="flex-row items-center gap-4 mt-7">
        <View className="flex-1 h-[60px] rounded-[20px] bg-gray-200" />
        <View className="flex-1 h-[60px] rounded-[20px] bg-gray-100" />
      </View>
    </View>
  );
};

export default LenderCardSkeleton;
