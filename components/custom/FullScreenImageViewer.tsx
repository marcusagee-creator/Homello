import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  FlatList,
  View,
  Dimensions,
  Pressable,
  Modal,
  Image,
} from "react-native";
import { X } from "lucide-react-native";
import CustomText from "@/components/text/CustomText";
import useInsets from "@/hooks/useInsets";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");
const IMAGE_GAP = 2;
const DEFAULT_ASPECT_RATIO = 4 / 3;

type FullScreenImageViewerProps = {
  visible: boolean;
  images: any[];
  activeIndex: number;
  onClose: () => void;
  onIndexChange: (index: number) => void;
  topPadding?: number;
};

export default function FullScreenImageViewer({
  visible,
  images,
  activeIndex,
  onClose,
  onIndexChange,
  topPadding,
}: FullScreenImageViewerProps) {
  const { top } = useInsets();
  const effectiveTopPadding = topPadding ?? top;
  const listRef = useRef<FlatList<any>>(null);
  const didInitialScrollRef = useRef(false);
  const [aspectRatios, setAspectRatios] = useState<number[]>([]);

  useEffect(() => {
    let isCancelled = false;

    Promise.all(
      images.map(
        (src) =>
          new Promise<number>((resolve) => {
            if (typeof src !== "string") {
              const asset = Image.resolveAssetSource(src);
              resolve(
                asset?.width && asset?.height
                  ? asset.width / asset.height
                  : DEFAULT_ASPECT_RATIO,
              );
              return;
            }

            Image.getSize(
              src,
              (width, height) =>
                resolve(
                  width > 0 && height > 0
                    ? width / height
                    : DEFAULT_ASPECT_RATIO,
                ),
              () => resolve(DEFAULT_ASPECT_RATIO),
            );
          }),
      ),
    ).then((ratios) => {
      if (!isCancelled) {
        setAspectRatios(ratios);
      }
    });

    return () => {
      isCancelled = true;
    };
  }, [images]);

  const imageHeights = useMemo(
    () =>
      images.map(
        (_, index) =>
          SCREEN_WIDTH /
          (aspectRatios[index] > 0
            ? aspectRatios[index]
            : DEFAULT_ASPECT_RATIO),
      ),
    [aspectRatios, images],
  );

  const imageOffsets = useMemo(() => {
    let offset = 0;
    return imageHeights.map((height) => {
      const currentOffset = offset;
      offset += height + IMAGE_GAP;
      return currentOffset;
    });
  }, [imageHeights]);

  useEffect(() => {
    if (!visible) {
      didInitialScrollRef.current = false;
      return;
    }

    if (
      didInitialScrollRef.current ||
      images.length === 0 ||
      aspectRatios.length !== images.length
    ) {
      return;
    }
    didInitialScrollRef.current = true;

    const frame = requestAnimationFrame(() => {
      listRef.current?.scrollToIndex({
        index: Math.max(0, Math.min(images.length - 1, activeIndex)),
        animated: false,
      });
    });

    return () => cancelAnimationFrame(frame);
  }, [activeIndex, aspectRatios.length, images.length, visible]);

  const handleScroll: React.ComponentProps<
    typeof FlatList
  >["onScroll"] = (e) => {
    if (images.length === 0) return;

    const viewportCenter =
      e.nativeEvent.contentOffset.y + SCREEN_HEIGHT / 2;
    const next = imageOffsets.reduce((closestIndex, offset, index) => {
      const imageCenter = offset + imageHeights[index] / 2;
      const closestCenter =
        imageOffsets[closestIndex] + imageHeights[closestIndex] / 2;
      return Math.abs(imageCenter - viewportCenter) <
        Math.abs(closestCenter - viewportCenter)
        ? index
        : closestIndex;
    }, 0);
    const clamped = Math.max(0, Math.min(images.length - 1, next));
    if (clamped !== activeIndex) {
      onIndexChange(clamped);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent={false}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={{ flex: 1, backgroundColor: "black" }}>
        <FlatList
          testID="full-screen-image-list"
          ref={listRef}
          data={images}
          keyExtractor={(_, index) => `fullscreen-image-${index}`}
          renderItem={({ item: src, index }) => {
            const imageHeight = imageHeights[index];
            return (
              <Image
                testID={`full-screen-image-${index}`}
                source={typeof src === "string" ? { uri: src } : src}
                style={{ width: SCREEN_WIDTH, height: imageHeight }}
                resizeMode="cover"
              />
            );
          }}
          ItemSeparatorComponent={() => (
            <View style={{ height: IMAGE_GAP, backgroundColor: "#111111" }} />
          )}
          showsVerticalScrollIndicator={false}
          getItemLayout={(_, index) => ({
            length: imageHeights[index] + IMAGE_GAP,
            offset: imageOffsets[index],
            index,
          })}
          initialScrollIndex={Math.max(
            0,
            Math.min(images.length - 1, activeIndex),
          )}
          onScroll={handleScroll}
          scrollEventThrottle={16}
        />

        {/* Close Button */}
        <Pressable
          style={{ position: "absolute", top: effectiveTopPadding + 10, right: 20 }}
          className="w-10 h-10 rounded-full bg-black/50 items-center justify-center"
          onPress={onClose}
        >
          <X size={24} color="white" />
        </Pressable>

        {/* Page Indicator */}
        <View
          style={{
            position: "absolute",
            bottom: 40,
            width: "100%",
            alignItems: "center",
          }}
        >
          <CustomText
            testID="full-screen-image-count"
            className="text-white font-semibold"
            size={16}
          >
            {activeIndex + 1} / {images.length}
          </CustomText>
        </View>
      </View>
    </Modal>
  );
}
