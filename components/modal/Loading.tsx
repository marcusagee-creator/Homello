import { useSettingModal } from "@/contexts/model-settings";
import { useSegments } from "expo-router";
import { View } from "react-native";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Image } from "expo-image";

const Loading = () => {
  const { modals } = useSettingModal();
  const segments = useSegments();
  const fullPathName = `/${segments.join("/")}`;

  const isLoading = useMemo(
    () => modals?.loading === true || fullPathName === "/",
    [modals, fullPathName],
  );
  const [showLoading, setShowLoading] = useState(isLoading);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (isLoading) {
      if (hideTimerRef.current) {
        clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
      setShowLoading(true);
      return;
    }
    if (!isLoading && !hideTimerRef.current) {
      hideTimerRef.current = setTimeout(() => {
        setShowLoading(false);
        hideTimerRef.current = null;
      }, 4000);
    }
    return () => {
      if (hideTimerRef.current) {
        clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
    };
  }, [isLoading]);

  return (
    <View
      style={{ display: showLoading ? "flex" : "none" }}
      className="flex-1 h-full w-full absolute top-0 right-0 z-[55]  justify-center items-center"
    >
      <View className=" bg-white h-full w-full  flex-col justify-center items-center">
        <Image
          source={require("@/assets/images/image-50.png")}
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 0,
            bottom: 0,
            width: "100%",
            height: "100%",
          }}
          contentFit="cover"
        />
        <Image
          source={require("@/assets/logo/logo.png")}
          style={{ width: 140, height: 140 }}
          contentFit="contain"
        />
      </View>
    </View>
  );
};

export default Loading;
