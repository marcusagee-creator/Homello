
import { Image } from "expo-image";
import { Pressable, View } from "react-native";
import { X } from "lucide-react-native";
import CustomText from "@/components/text/CustomText";

const PhotoThumb = ({
  uri,
  isThumbnail,
  onRemove,
  onSetThumbnail,
}: {
  uri: string;
  isThumbnail: boolean;
  onRemove: () => void;
  onSetThumbnail: () => void;
}) => {
  return (
    <View className="w-[92px] h-[92px] mr-3 mb-3">
      <Pressable onPress={onSetThumbnail}>
        <Image
          source={{ uri }}
          style={{
            width: 92,
            height: 92,
            borderRadius: 14,
            borderWidth: isThumbnail ? 2 : 0,
            borderColor: isThumbnail ? "#2563EB" : "transparent",
          }}
          contentFit="cover"
        />
        {isThumbnail && (
          <View className="absolute bottom-1 left-1 bg-primary px-1 rounded">
            <CustomText size={10} className="text-white font-bold">
              Main
            </CustomText>
          </View>
        )}
      </Pressable>
      <Pressable
        onPress={onRemove}
        className="absolute -top-2 -right-2 w-[28px] h-[28px] rounded-full bg-white border border-black/10 items-center justify-center"
      >
        <X size={16} color="#111827" />
      </Pressable>
    </View>
  );
};

export default PhotoThumb;
