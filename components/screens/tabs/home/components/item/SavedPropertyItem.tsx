import React from "react";
import { View, Pressable, Image } from "react-native";

import BedIcon from "@/assets/icons/home/BedIcon";
import BathIcon from "@/assets/icons/home/BathIcon";
import SqftIcon from "@/assets/icons/home/SqftIcon";
import ArrorDownIcon from "@/assets/icons/home/ArrorDownIcon";
import { BlurView } from "expo-blur";
import HeartIcon from "@/assets/icons/home/HeartIcon";
import CustomText from "@/components/text/CustomText";
import { useBookmarks } from "@/hooks/useBookmarks";
import { Property } from "@/types/property";

interface SavedPropertyItemProps {
  item: Property;
  onPress?: () => void;
}

const SavedPropertyItem: React.FC<SavedPropertyItemProps> = ({
  item,
  onPress,
}) => {
  const { toggleBookmark, isBookmarked, isPending } = useBookmarks();

  const handleToggleBookmark = (e: any) => {
    e.stopPropagation();
    toggleBookmark(item.id);
  };

  const isFavorite = isBookmarked(item.id);

  const imageSource =
    typeof item.image === "string" ? { uri: item.image } : item.image;

  return (
    <Pressable
      onPress={onPress}
      className="flex-row bg-white rounded-[32px] p-4 mb-4 shadow-[0px_4px_20px_rgba(0,0,0,0.08)] border border-gray-100 items-center"
    >
      {/* Image Section */}
      <View className="relative w-28 h-40 rounded-[28px] overflow-hidden mr-5 bg-gray-100 shadow-sm">
        {imageSource && (
          <Image
            source={imageSource}
            className="w-full h-full"
            resizeMode="cover"
          />
        )}

        {/* Pagination Dots */}
        <View className="absolute bottom-3 left-0 right-0 flex-row justify-center gap-1.5">
          {[1, 2, 3, 4].map((i) => (
            <View
              key={i}
              className={`w-2 h-2 rounded-full ${i === 3 ? "bg-white scale-125" : "bg-white/40"}`}
            />
          ))}
        </View>

        <Pressable
          onPress={handleToggleBookmark}
          disabled={isPending}
          className="absolute top-2 right-2 w-8 h-8 items-center justify-center rounded-full bg-white/20"
        >
          <BlurView
            intensity={20}
            tint="light"
            className="w-full h-full items-center justify-center rounded-full"
          >
            <HeartIcon
              size={16}
              color={isFavorite ? "#EF4444" : "#FFFFFF"}
              fill={isFavorite ? "#EF4444" : "transparent"}
            />
          </BlurView>
        </Pressable>
      </View>

      {/* Details Section */}
      <View className="flex-1 ml-4">
        <View className="flex-row justify-between items-start">
          <View className="flex-row items-center">
            <CustomText size="lg" className="text-gray-900 font-bold">
              ${item.price.toLocaleString()}
            </CustomText>
            {item.originalPrice > item.price && (
              <>
                <View className="mx-1">
                  <ArrorDownIcon size={14} color="#22C55E" />
                </View>
                <CustomText size="sm" className="text-gray-400 line-through font-medium">
                  ${item.originalPrice.toLocaleString()}
                </CustomText>
              </>
            )}
          </View>
        </View>

        <View className="flex-row items-center gap-3 mt-1">
          <View className="flex-row items-center">
            <BedIcon size={18} color="#6B7280" />
            <CustomText size="xs" className="text-gray-500 ml-1 font-medium">
              {item.beds} Bd
            </CustomText>
          </View>
          <View className="flex-row items-center">
            <BathIcon size={18} color="#6B7280" />
            <CustomText size="xs" className="text-gray-500 ml-1 font-medium">
              {item.baths} Ba
            </CustomText>
          </View>
          <View className="flex-row items-center">
            <SqftIcon size={18} color="#6B7280" />
            <CustomText size="xs" className="text-gray-500 ml-1 font-medium">
              {item.sqft.toLocaleString()} sqft
            </CustomText>
          </View>
        </View>

        <View className="mt-2">
          <CustomText size="xs" className="text-gray-500 font-medium" numberOfLines={1}>
            {item.address?.streetAddress || item.streetAddress}
          </CustomText>
          <CustomText size="xs" className="text-gray-500 font-medium" numberOfLines={1}>
            {item.neighborhood}, {item.city}
          </CustomText>
        </View>
      </View>
    </Pressable>
  );
};

export default SavedPropertyItem;
