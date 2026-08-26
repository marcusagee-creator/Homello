import React, { useMemo, useState } from "react";
import {
  View,
  ImageBackground,
  ScrollView,
  Dimensions,
  Pressable,
} from "react-native";
import { BlurView } from "expo-blur";
import CustomText from "@/components/text/CustomText";
import { cn } from "@/utils/cn";
import useInsets from "@/hooks/useInsets";
import FullScreenImageViewer from "@/components/custom/FullScreenImageViewer";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

type ListingImageHeroProps = {
  images: any[];
  height: number;
  badgeLabel?: string;
};

export default function ListingImageHero({
  images,
  height,
  badgeLabel = "",
}: ListingImageHeroProps) {
  const { top } = useInsets();
  const scrollRef = React.useRef<ScrollView>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const dots = useMemo(() => {
    const maxDots = 5;
    const safeMax = Math.min(maxDots, images.length);
    const start = Math.max(
      0,
      Math.min(activeIndex - Math.floor(safeMax / 2), images.length - safeMax),
    );
    return Array.from({ length: safeMax }, (_, i) => start + i);
  }, [activeIndex, images.length]);

  const handleMomentumScrollEnd: React.ComponentProps<
    typeof ScrollView
  >["onMomentumScrollEnd"] = (e) => {
    const next = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
    const clamped = Math.max(0, Math.min(images.length - 1, next));
    setActiveIndex(clamped);
  };

  const closeFullscreen = () => {
    setIsFullscreen(false);
    scrollRef.current?.scrollTo({ x: SCREEN_WIDTH * activeIndex, animated: false });
  };

  return (
    <View style={{ width: SCREEN_WIDTH, height }}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleMomentumScrollEnd}
      >
        {images.length > 0 ? (
          images.map((src, idx) => (
            <Pressable key={`${idx}`} onPress={() => setIsFullscreen(true)}>
              <ImageBackground
                source={typeof src === "string" ? { uri: src } : src}
                style={{ width: SCREEN_WIDTH, height }}
                resizeMode="cover"
              />
            </Pressable>
          ))
        ) : (
          <View
            style={{ width: SCREEN_WIDTH, height }}
            className="bg-gray-100"
          />
        )}
      </ScrollView>

      <FullScreenImageViewer
        visible={isFullscreen}
        images={images}
        activeIndex={activeIndex}
        onClose={closeFullscreen}
        onIndexChange={(index) => setActiveIndex(index)}
      />

      {/* Bottom Controls */}
      <View className="absolute bottom-4 left-5 right-5 flex-row justify-between items-center">
         <View className=" flex-1 flex-row justify-start">
        </View>

        {/* Dots */}
        <View className="items-center">
          <View className="flex-row items-center gap-2">
            {dots.map((idx, i) => {
              const isActive = idx === activeIndex;
              const isEdge = i === 0 || i === dots.length - 1;
              const size = isActive ? 10 : isEdge ? 6 : 8;
              const opacity = isActive ? 1 : isEdge ? 0.5 : 0.7;
              return (
                <View
                  key={`${idx}`}
                  style={{
                    width: size,
                    height: size,
                    borderRadius: size / 2,
                    opacity,
                    backgroundColor: "#FFFFFF",
                  }}
                />
              );
            })}
          </View>
        </View>

        {/* Count */}
        <View className=" flex-1  flex-row justify-end">
          <View className="bg-black/35 rounded-full px-3 py-1.5 border border-white/30">
            <CustomText
              className="text-white font-semibold tracking-tight"
              size={13}
            >
              {images.length > 0
                ? `${activeIndex + 1}/${images.length}`
                : "0/0"}
            </CustomText>
          </View>
        </View>
      </View>
    </View>
  );
}
