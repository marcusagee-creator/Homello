import React, { useMemo, useState } from "react";
import {
  FlatList,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  View,
} from "react-native";
import { BlurView } from "expo-blur";
import CustomText from "@/components/text/CustomText";
import HeartIcon from "@/assets/icons/home/HeartIcon";
import BathIcon from "@/assets/icons/home/BathIcon";
import BedIcon from "@/assets/icons/home/BedIcon";
import ArrorDownIcon from "@/assets/icons/home/ArrorDownIcon";
import { Property } from "@/types/property";
import { useBookmarks } from "@/hooks/useBookmarks";

const BlurViewComponent = BlurView as unknown as React.ComponentType<any>;

interface PropertyListItemProps {
  item: Property;
  onPress?: () => void;
}

const PropertyListItem: React.FC<
  PropertyListItemProps & { type: "recommended" | "saved" | "recent" }
> = ({ item, onPress, type }) => {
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

  return (
    <View className="mb-6 bg-white">
      {/* Image Section */}
      <View
        testID={`property-image-container-${item.id}`}
        className="relative h-64 w-full rounded-[16px] overflow-hidden mb-3 bg-gray-100"
        onLayout={(event) => setImageWidth(event.nativeEvent.layout.width)}
      >
        {imageWidth > 0 && images.length > 0 && (
          <FlatList
            testID={`property-image-carousel-${item.id}`}
            style={{ flex: 1 }}
            data={images}
            keyExtractor={(image, index) => `${image}-${index}`}
            renderItem={({ item: image }) => (
              <Pressable onPress={onPress}>
                <Image
                  source={{ uri: image }}
                  style={{ width: imageWidth, height: "100%" }}
                  resizeMode="cover"
                />
              </Pressable>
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
        )}

        {/* Top Badges */}
        <View
          pointerEvents="box-none"
          className="absolute top-3 left-3 right-3 flex-row justify-between items-start"
        >
          <View>
            {type !== "recommended" && item.isNew ? (
              <BlurViewComponent
                intensity={50}
                tint="dark"
                className="p-3 rounded-full overflow-hidden"
              >
                <CustomText className="text-white  font-medium" size={14}>
                  Apply Instantly
                </CustomText>
              </BlurViewComponent>
            ) : null}
          </View>

          <Pressable
            onPress={handleToggleBookmark}
            disabled={isPending}
            className="rounded-full overflow-hidden"
          >
            <BlurViewComponent
              intensity={50}
              tint="dark"
              className="w-14 h-14 items-center justify-center"
            >
              <HeartIcon
                size={26}
                color={isFavorite ? "#EF4444" : "#FFFFFF"}
                fill={isFavorite ? "#EF4444" : "none"}
              />
            </BlurViewComponent>
          </Pressable>
        </View>

        {images.length > 1 && (
          <View
            pointerEvents="none"
            className="absolute bottom-3 w-full flex-row items-center justify-center gap-1.5"
          >
            {visibleDotIndexes.map((imageIndex) => (
              <View
                testID={`property-image-dot-${item.id}-${imageIndex}`}
                key={`home-image-dot-${imageIndex}`}
                className={`h-2 w-2 rounded-full ${
                  imageIndex === activeImageIndex ? "bg-white" : "bg-white/50"
                }`}
              />
            ))}
          </View>
        )}
      </View>

      {/* Details Section */}
      <Pressable onPress={onPress}>
        <View className="flex-row items-center gap-2 mb-1">
          <CustomText
            size={20}
            className=" tracking-tighter font-bold text-black"
          >
            ${item.price.toLocaleString()}
          </CustomText>
          {item.originalPrice > item.price && (
            <>
              <ArrorDownIcon size={20} color="#16A34A" />
              <CustomText className=" tracking-tighter font-bold text-black/60 line-through">
                ${item.originalPrice.toLocaleString()}
              </CustomText>
            </>
          )}
        </View>

        <View className="flex-row items-center gap-4 mb-1">
          <View className="flex-row items-center gap-1.5">
            <BedIcon size={18} color="#6B7280" />
            <CustomText className="text-black/60 font-medium" size={14}>
              {item.beds} Beds
            </CustomText>
          </View>
          <View className="flex-row items-center gap-1.5">
            <BathIcon size={18} color="#6B7280" />
            <CustomText className="text-black/60 font-medium" size={14}>
              {item.baths} Baths
            </CustomText>
          </View>
        </View>

        <CustomText className="text-black/60 mt-2" size={14}>
          {[item.address?.streetAddress, item.address?.city, item.address?.state]
            .filter(Boolean)
            .join(", ")}
        </CustomText>

        {/* Why this match section */}
        {item.matchReasons && item.matchReasons.length > 0 && (
          <View className="bg-[#EFF6FF] p-4 rounded-[16px] px-10 mt-4">
            <CustomText className="text-primary font-medium mb-2" size={12}>
              Why this match
            </CustomText>
            {item.matchReasons.map((reason, index) => (
              <View key={index} className="flex-row items-center mb-1">
                <View className="w-1.5 h-1.5 rounded-full bg-[#757575] mr-2" />
                <CustomText className="text-[#757575]" size={8}>
                  {reason}
                </CustomText>
              </View>
            ))}
          </View>
        )}
      </Pressable>
    </View>
  );
};

export default PropertyListItem;
