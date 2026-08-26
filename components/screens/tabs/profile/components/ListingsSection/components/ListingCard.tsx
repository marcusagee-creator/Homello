import React from "react";
import { View, Pressable, Image } from "react-native";
import { MoreVertical } from "lucide-react-native";
import CustomText from "@/components/text/CustomText";
import BedIcon from "@/assets/icons/home/BedIcon";
import BathIcon from "@/assets/icons/home/BathIcon";
import SqftIcon from "@/assets/icons/home/SqftIcon";
import ArrorDownIcon from "@/assets/icons/home/ArrorDownIcon";

export interface ListingCardProps {
  price: string;
  originalPrice?: string;
  beds: number;
  baths: number;
  sqft: string;
  address: string;
  image: string | null;
  isDraft?: boolean;
}

const ListingCard: React.FC<ListingCardProps> = ({
  price,
  originalPrice,
  beds,
  baths,
  sqft,
  address,
  image,
}) => {
  return (
    <View className="p-3 border border-gray-100 mb-4 rounded-[24px] flex-row bg-white shadow-sm">
      <View className="relative">
        {image ? (
          <Image
            source={{ uri: image }}
            className="w-16 h-24 rounded-2xl bg-gray-100"
            resizeMode="cover"
          />
        ) : null}


        <View className="absolute bottom-2 left-0 right-0 flex-row justify-center gap-1">
          {[1, 2, 3, 4].map((i) => (
            <View
              key={i}
              className={`w-1.5 h-1.5 rounded-full ${i === 1 ? "bg-white" : "bg-white/50"}`}
            />
          ))}
        </View>
      </View>

      <View className="flex-1 ml-4">
        <View className="flex-row justify-between items-start">
          <View className="flex-row items-center">
            <CustomText size="lg" className="text-gray-900 font-bold">
              {price}
            </CustomText>
            {originalPrice && (
              <>
                <View className="mx-1">
                  <ArrorDownIcon size={14} color="#22C55E" />
                </View>
                <CustomText
                  size="sm"
                  className="text-gray-400 line-through font-medium"
                >
                  {originalPrice}
                </CustomText>
              </>
            )}
          </View>
          <Pressable>
            <MoreVertical size={20} color="#9CA3AF" />
          </Pressable>
        </View>

        <View className="flex-row items-center gap-3 mt-1">
          <View className="flex-row items-center">
            <BedIcon size={18} color="#6B7280" />
            <CustomText size="xs" className="text-gray-500 ml-1 font-medium">
              {beds} Bd
            </CustomText>
          </View>
          <View className="flex-row items-center">
            <BathIcon size={18} color="#6B7280" />
            <CustomText size="xs" className="text-gray-500 ml-1 font-medium">
              {baths} Ba
            </CustomText>
          </View>
          <View className="flex-row items-center">
            <SqftIcon size={18} color="#6B7280" />
            <CustomText size="xs" className="text-gray-500 ml-1 font-medium">
              {sqft} sqft
            </CustomText>
          </View>
        </View>

        <CustomText
          size="xs"
          className="text-gray-500 mt-2 font-medium"
          numberOfLines={2}
        >
          {address}
        </CustomText>
      </View>
    </View>
  );
};

export default ListingCard;
