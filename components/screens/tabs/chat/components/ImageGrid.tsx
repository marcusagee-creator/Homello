import React from "react";
import { View, Image } from "react-native";
import CustomText from "@/components/text/CustomText";

interface ImageGridProps {
  images: string[];
}

const ImageGrid = ({ images }: ImageGridProps) => {
  const visibleImages = images.slice(0, 6);
  const remainingCount = images.length - 6;

  return (
    <View className="flex-row flex-wrap gap-2 mb-1">
      {visibleImages.map((img, index) => (
        <View key={index} className="relative">
          <Image
            source={{ uri: img }}
            className="w-[80px] h-[80px] rounded-[16px] bg-gray-200"
            resizeMode="cover"
          />
          {index === 5 && remainingCount > 0 && (
            <View className="absolute inset-0 bg-black/50 rounded-[16px] items-center justify-center">
              <CustomText className="text-white font-bold text-lg">
                +{remainingCount}
              </CustomText>
            </View>
          )}
        </View>
      ))}
    </View>
  );
};

export default ImageGrid;
