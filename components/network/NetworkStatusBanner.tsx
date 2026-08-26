import React, { useState } from "react";
import {
  StyleSheet,
  ActivityIndicator,
  View,
  Pressable,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNetworkStore } from "@/store/useNetworkStore";
import CustomText from "../text/CustomText";
import Animated, { FadeInUp, FadeOutUp } from "react-native-reanimated";
import { useUser } from "@/contexts";
import { useSegments } from "expo-router";
import NetInfo from "@react-native-community/netinfo";

const NetworkStatusBanner = () => {
  const isOnline = useNetworkStore((state) => state.isOnline);
  const setIsOnline = useNetworkStore((state) => state.setIsOnline);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const segments = useSegments();
  const fullPathName = `/${segments.join("/")}`;

  const { isLoading } = useUser();
  const insets = useSafeAreaInsets();

  const handleRetry = async () => {
    setIsRefreshing(true);
    try {
      const state = await NetInfo.fetch();
      const onlineStatus =
        state.isConnected && state.isInternetReachable !== false;
      setIsOnline(!!onlineStatus);
    } finally {
      // Small delay for better UX
      setTimeout(() => setIsRefreshing(false), 500);
    }
  };

  if (isOnline || isLoading || fullPathName === "/") {
    return null;
  }

  return (
    <Animated.View
      entering={FadeInUp}
      exiting={FadeOutUp}
      style={[styles.container, { paddingTop: insets.top }]}
      className="bg-red-500 absolute top-0 left-0 right-0 z-[100] py-2 px-4"
    >
      <View className="flex-row items-center justify-between">
        <CustomText className="text-white font-medium " size={14}>
          No Internet Connection
        </CustomText>
        <Pressable
          onPress={handleRetry}
          disabled={isRefreshing}
          className="bg-white/20 px-3 py-1 rounded-full flex-row items-center"
        >
          {isRefreshing ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <CustomText className="text-white  font-bold" size={14}>
              Try again
            </CustomText>
          )}
        </Pressable>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
});

export default NetworkStatusBanner;
