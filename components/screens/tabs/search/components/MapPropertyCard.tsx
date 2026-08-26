import React, { useMemo } from "react";
import { View, Image, Pressable } from "react-native";
import { BlurView } from "expo-blur";
import CustomText from "@/components/text/CustomText";
import HeartIcon from "@/assets/icons/home/HeartIcon";
import BathIcon from "@/assets/icons/home/BathIcon";
import BedIcon from "@/assets/icons/home/BedIcon";
import ArrorDownIcon from "@/assets/icons/home/ArrorDownIcon";
import { Property } from "@/types/property";
import SqftIcon from "@/assets/icons/home/SqftIcon";
import useScreenSize from "@/hooks/useScreenSize";
import { cn } from "@/utils/cn";
import { useQuery } from "@tanstack/react-query";
import { propertyService } from "@/lib/services/propertyService";

interface MapPropertyCardProps {
  item: Property;
  onPress?: () => void;
  selected?: boolean;
  width?: number;
}

const MapPropertyCard: React.FC<MapPropertyCardProps> = ({
  item: initialItem,
  onPress,
  selected = false,
  width,
}) => {
  const { wp, hp } = useScreenSize();

  // Fetch full details if basic info like beds/baths is missing (lightweight marker)
  const { data: fullDetails } = useQuery({
    queryKey: ["property", initialItem.id],
    queryFn: () => propertyService.getById(initialItem.id),
    enabled: initialItem.beds === 0 && initialItem.baths === 0,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  const item = useMemo(() => {
    if (fullDetails?.item) {
      // Merge initial data with full details, keeping initial coordinates if needed
      return {
        ...initialItem,
        ...fullDetails.item,
        // Ensure we keep coordinates from initialItem if fullDetails doesn't have them
        latitude: initialItem.latitude ?? fullDetails.item.latitude,
        longitude: initialItem.longitude ?? fullDetails.item.longitude,
      } as Property;
    }
    return initialItem;
  }, [initialItem, fullDetails]);

  // Handle image source (require vs uri)
  const imageSource =
    typeof item.image === "string" ? { uri: item.image } : item.image;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      className={cn(
        "flex-row bg-white rounded-[16px] p-3 shadow-[0_4px_12px_rgba(0,0,0,0.2)] items-center",
        selected
          ? "border-2 border-primary ring-4 ring-primary/10"
          : "border border-gray-100",
      )}
      style={{
        width: width ?? wp(87),
      }}
    >
      {/* Image Section */}
      <View className="relative w-32 h-32 rounded-2xl overflow-hidden mr-4 bg-gray-100">
        {imageSource && (
          <Image
            source={imageSource}
            className="w-full h-full"
            resizeMode="cover"
          />
        )}

        <View className="absolute top-2  right-2 overflow-hidden rounded-full p-1.5  w-10 h-10  items-center justify-center">
          <BlurView
            intensity={30}
            tint="dark"
            className="  bg-white p-1.5  w-10 h-14  items-center justify-center"
          >
            <HeartIcon size={hp(2.2)} color={"#FFFFFF"} fill={"none"} />
          </BlurView>
        </View>
      </View>

      {/* Details Section */}
      <View className="flex-1 justify-center gap-1">
        <View className="flex-row items-center gap-1">
          <CustomText
            className="font-bold text-black tracking-tight"
            size={hp(2.2)}
          >
            ${item.price.toLocaleString()}
          </CustomText>
          {item.originalPrice > item.price && (
            <View className="flex-row items-center">
              <ArrorDownIcon size={hp(1.5)} color="#16A34A" />
              <CustomText
                className=" text-black/60 line-through tracking-tight"
                size={hp(1.4)}
              >
                ${item.originalPrice.toLocaleString()}
              </CustomText>
            </View>
          )}
        </View>

        <View className="flex-row items-center gap-3 mt-1 mb-1">
          <View className="flex-row items-center gap-1">
            <BedIcon size={hp(1.5)} color="#6B7280" />
            <CustomText
              className="text-black/60 font-medium tracking-tight"
              size={hp(1.5)}
            >
              {item.beds} Bd
            </CustomText>
          </View>
          <View className="flex-row items-center gap-1">
            <BathIcon size={hp(1.5)} color="#6B7280" />
            <CustomText
              className="text-black/60 font-medium tracking-tight"
              size={hp(1.5)}
            >
              {item.baths} Ba
            </CustomText>
          </View>
          <View className="flex-row items-center gap-1">
            <SqftIcon size={hp(1.5)} color="#6B7280" />
            <CustomText
              className="text-black/60 font-medium tracking-tight"
              size={hp(1.5)}
            >
              {item.sqft.toLocaleString()} sqft
            </CustomText>
          </View>
        </View>

        <CustomText
          className="text-black/60 font-semibold tracking-tight"
          size={hp(1.5)}
        >
          {item.address?.streetAddress}
        </CustomText>
        <CustomText className="text-black/60 tracking-tight" size={hp(1.5)}>
          {item.address?.city ?? ""}, {item.address?.state ?? ""}
        </CustomText>
      </View>
    </Pressable>
  );
};

export default MapPropertyCard;
