import React, { useMemo, useState } from "react";
import {
  FlatList,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  TouchableOpacity,
  View,
} from "react-native";
import {
  GestureDetector,
  type GestureType,
} from "react-native-gesture-handler";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import CustomText from "@/components/text/CustomText";
import HeartIcon from "@/assets/icons/home/HeartIcon";
import BathIcon from "@/assets/icons/home/BathIcon";
import SqftIcon from "@/assets/icons/home/SqftIcon";
import BedIcon from "@/assets/icons/home/BedIcon";
import { useBookmarks } from "@/hooks/useBookmarks";
import { Property } from "@/types/property";

interface PropertyCardProps {
  item: Property;
  onPress?: () => void;
  imageGesture?: GestureType;
}

const PropertyCard: React.FC<PropertyCardProps> = ({ item, imageGesture }) => {
  const { toggleBookmark, isBookmarked, isPending } = useBookmarks();
  const [imageWidth, setImageWidth] = useState(0);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const handleToggleBookmark = (e: any) => {
    e.stopPropagation();
    toggleBookmark(item.id);
  };

  const isFavorite = isBookmarked(item.id);

  const images = useMemo(
    () =>
      Array.from(
        new Set(
          [...(item.images ?? []), item.image]
            .filter((image): image is string => Boolean(image))
            .map((image) => image.trim())
            .filter(Boolean),
        ),
      ),
    [item.image, item.images],
  );
  const visibleDotIndexes = useMemo(() => {
    if (images.length <= 5) {
      return images.map((_, index) => index);
    }

    const start = Math.min(
      Math.max(activeImageIndex - 2, 0),
      images.length - 5,
    );
    return Array.from({ length: 5 }, (_, index) => start + index);
  }, [activeImageIndex, images]);

  const handleImageScrollEnd = (
    event: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    if (!imageWidth) return;

    const nextIndex = Math.round(
      event.nativeEvent.contentOffset.x / imageWidth,
    );
    setActiveImageIndex(Math.min(Math.max(nextIndex, 0), images.length - 1));
  };

  if (images.length === 0) {
    return null;
  }

  const imageCarousel = (
    <FlatList
      style={{ flex: 1 }}
      data={images}
      keyExtractor={(image, index) => `${image}-${index}`}
      renderItem={({ item: image }) => (
        <Image
          source={{ uri: image }}
          style={{ width: imageWidth, height: "100%" }}
          resizeMode="cover"
        />
      )}
      horizontal
      pagingEnabled
      nestedScrollEnabled
      directionalLockEnabled
      bounces={false}
      showsHorizontalScrollIndicator={false}
      onMomentumScrollEnd={handleImageScrollEnd}
      scrollEventThrottle={16}
    />
  );

  return (
    <View
      className="flex-1 rounded-[28px] border border-white bg-white h-full overflow-hidden"
      onLayout={(event) => setImageWidth(event.nativeEvent.layout.width)}
    >
      {imageWidth > 0 &&
        (imageGesture ? (
          <GestureDetector gesture={imageGesture}>
            <View className="absolute inset-0">{imageCarousel}</View>
          </GestureDetector>
        ) : (
          <View className="absolute inset-0">{imageCarousel}</View>
        ))}

      <LinearGradient
        pointerEvents="none"
        colors={["transparent", "rgba(0,0,0,0.9)"]}
        style={{
          position: "absolute",
          width: "100%",
          height: "40%",
          bottom: 0,
        }}
      />
      <View pointerEvents="box-none" className="flex-1 justify-between p-3">
        <View className="flex-row justify-between items-start">
          <BlurView
            intensity={70}
            tint="dark"
            className="px-3 py-2 rounded-full overflow-hidden"
          >
            <CustomText className="text-white font-semibold">
              Apply Instantly
            </CustomText>
          </BlurView>
          <TouchableOpacity
            onPress={handleToggleBookmark}
            disabled={isPending}
            className="rounded-full overflow-hidden"
          >
            <BlurView
              intensity={70}
              tint="dark"
              className="w-10 h-10 items-center justify-center"
            >
              <HeartIcon
                size={20}
                color={isFavorite ? "#EF4444" : "#FFFFFF"}
                fill={isFavorite ? "#EF4444" : "none"}
              />
            </BlurView>
          </TouchableOpacity>
        </View>

        <View className="gap-1 p-2">
          <View className="flex-row items-center gap-2">
            <CustomText className="font-bold text-white" size={24}>
              ${item.price.toLocaleString()}
            </CustomText>
            {item.originalPrice > item.price && (
              <CustomText
                size={16}
                className="text-gray-300 tracking-tight line-through"
              >
                ${item.originalPrice.toLocaleString()}
              </CustomText>
            )}
          </View>

          <CustomText className="text-white/60 mb-2 py-2 tracking-tight">
            {item.address?.city ?? ""}, {item.address?.state ?? ""}{" "}
            {item.address.streetAddress}
          </CustomText>

          <View className="flex-row items-center gap-4">
            <View className="flex-row items-center gap-1">
              <BedIcon size={16} color="#ffffff" />
              <CustomText
                size={16}
                className="text-white tracking-tight font-medium"
              >
                {item.beds}bd
              </CustomText>
            </View>
            <View className="flex-row items-center gap-1">
              <BathIcon size={16} color="#ffffff" />
              <CustomText
                size={16}
                className="text-white tracking-tight font-medium"
              >
                {item.baths}ba
              </CustomText>
            </View>
            <View className="flex-row items-center gap-1">
              <SqftIcon size={16} color="#ffffff" />
              <CustomText
                size={16}
                className="text-white tracking-tight font-medium"
              >
                {item.sqft.toLocaleString()} sqft
              </CustomText>
            </View>
          </View>
        </View>
      </View>

      {images.length > 1 && (
        <View
          pointerEvents="none"
          className="absolute bottom-24 w-full flex-row items-center justify-center gap-1.5"
        >
          {visibleDotIndexes.map((imageIndex) => (
            <View
              key={`card-image-dot-${imageIndex}`}
              className={`h-2 w-2 rounded-full ${
                imageIndex === activeImageIndex ? "bg-white" : "bg-white/50"
              }`}
            />
          ))}
        </View>
      )}
    </View>
  );
};

export default PropertyCard;
