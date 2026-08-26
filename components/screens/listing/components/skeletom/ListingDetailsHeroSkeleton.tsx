import BackIcon from "@/assets/icons/BackIcon";
import { router } from "expo-router";
import React from "react";
import { View, Dimensions, Pressable } from "react-native";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

type Props = {
  height: number;
  topPadding: number;
};

export default function ListingDetailsHeroSkeleton({
  height,
  topPadding,
}: Props) {
  return (
    <View style={{ width: SCREEN_WIDTH, height }} className="bg-gray-200">
      {/* Top Navigation */}
      <View
        style={{
          paddingTop: topPadding,
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
        }}
        className="px-5 flex-row items-center"
      >
        <Pressable
          className="w-12 h-12 rounded-full bg-white/95 border border-black/10 items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.18)]"
          onPress={() => router.back()}
        >
          <BackIcon />
        </Pressable>

        <View className="ml-auto flex-row items-center gap-3">
          <View className="w-12 h-12 rounded-full bg-gray-300 border border-white/20" />
        </View>
      </View>

      {/* Bottom Controls */}
      <View className="absolute bottom-4 left-5 right-5 flex-row justify-between items-center">
        <View className="flex-1">
        </View>

        <View className="flex-row gap-2">
          {[...Array(5)].map((_, i) => (
            <View key={i} className="w-2 h-2 rounded-full bg-gray-300" />
          ))}
        </View>

        <View className="flex-1 items-end">
          <View className="w-16 h-8 rounded-full bg-gray-300 border border-white/20" />
        </View>
      </View>
    </View>
  );
}
