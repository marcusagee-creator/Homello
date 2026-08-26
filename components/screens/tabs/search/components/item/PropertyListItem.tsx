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
import useScreenSize from "@/hooks/useScreenSize";
import { useBookmarks } from "@/hooks/useBookmarks";

const BlurViewComponent = BlurView as unknown as React.ComponentType<any>;

interface PropertyListItemProps {
  item: Property;
  onPress?: () => void;
}

const PropertyListItem: React.FC<PropertyListItemProps> = ({
  item,
  onPress,
}) => {
  const { toggleBookmark, isBookmarked, isPending } = useBookmarks();

  const handleToggleBookmark = (e: any) => {
    e.stopPropagation();
    toggleBookmark(item.id);
  };

  const isFavorite = isBookmarked(item.id);

  const { hp } = useScreenSize();
  const [imageWidth, setImageWidth] = useState(0);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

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

  const rawStatus = item.propertyType || "";
  const formattedStatus = rawStatus.replace(/([A-Z])/g, " $1").trim();

  return (
    <View className="mb-6 bg-white">
      {/* Image Section */}
      <View
        className="relative h-64 w-full rounded-[16px] overflow-hidden mb-3 bg-gray-100"
        onLayout={(event) => setImageWidth(event.nativeEvent.layout.width)}
      >
        {imageWidth > 0 && images.length > 0 && (
          <FlatList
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
            {item.isNew || formattedStatus ? (
              <BlurViewComponent
                intensity={50}
                tint="dark"
                className="p-3 rounded-full overflow-hidden"
              >
                <CustomText
                  className="text-white font-medium tracking-tight"
                  size={hp(1.7)}
                >
                  {item.isNew ? "Apply Instantly" : formattedStatus}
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
              intensity={20}
              tint="dark"
              className="w-14 h-14 items-center justify-center"
            >
              <HeartIcon
                size={hp(3.2)}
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
                key={`image-dot-${imageIndex}`}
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
            size={hp(2.5)}
            className="tracking-tighter font-bold text-black"
          >
            ${item.price.toLocaleString()}
          </CustomText>
          {item.originalPrice > item.price && (
            <>
              <ArrorDownIcon size={hp(2.5)} color="#16A34A" />
              <CustomText
                size={hp(2.5)}
                className="tracking-tighter font-bold text-black/60 line-through"
              >
                ${item.originalPrice.toLocaleString()}
              </CustomText>
            </>
          )}
        </View>

        <View className="flex-row items-center gap-4 mb-1">
          <View className="flex-row items-center gap-1.5">
            <BedIcon size={hp(2.2)} color="#6B7280" />
            <CustomText
              className="text-black/60 font-medium tracking-tight"
              size={hp(1.7)}
            >
              {item.beds} Beds
            </CustomText>
          </View>
          <View className="flex-row items-center gap-1.5">
            <BathIcon size={hp(2.2)} color="#6B7280" />
            <CustomText
              className="text-black/60 font-medium tracking-tight"
              size={hp(1.7)}
            >
              {item.baths} Baths
            </CustomText>
          </View>
        </View>

        <CustomText
          className="text-black/60 mt-2 tracking-tight"
          size={hp(1.7)}
        >
          {[
            item.address?.streetAddress,
            item.address?.city,
            item.address?.state,
          ]
            .filter(Boolean)
            .join(", ")}
        </CustomText>
      </Pressable>
    </View>
  );
};

export default PropertyListItem;
