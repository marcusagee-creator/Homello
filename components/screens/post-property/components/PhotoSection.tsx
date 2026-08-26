import { Alert, Pressable, View } from "react-native";
import CustomText from "@/components/text/CustomText";
import {
  usePostPropertyStore,
  PhotoCategory,
} from "../../../../store/usePostPropertyStore";
import { useCallback } from "react";
import * as ImagePicker from "expo-image-picker";
import { toast } from "@/utils/toast";
import uuid from "react-native-uuid";
import { Plus } from "lucide-react-native";
import PhotoThumb from "./PhotoThumb";

const PhotoSection = ({
  title,
  category,
}: {
  title: string;
  category: PhotoCategory;
}) => {
  const items = usePostPropertyStore((s) => s.photos[category] ?? []);
  const thumbnailId = usePostPropertyStore((s) => s.thumbnailId);
  const setThumbnailId = usePostPropertyStore((s) => s.setThumbnailId);
  const addPhotos = usePostPropertyStore((s) => s.addPhotos);
  const removePhoto = usePostPropertyStore((s) => s.removePhoto);

  const pickFromGallery = useCallback(async () => {
    const perm = await ImagePicker.getMediaLibraryPermissionsAsync();
    if (perm.status !== "granted") {
      const req = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (req.status !== "granted") {
        toast.error("Photo permission denied");
        return;
      }
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.9,
      selectionLimit: 12,
    });

    if (result.canceled) return;

    const next = result.assets.map((a) => ({
      id: String(uuid.v4()),
      uri: a.uri,
    }));
    addPhotos(category, next);
  }, [addPhotos, category]);

  const takePhoto = useCallback(async () => {
    const perm = await ImagePicker.getCameraPermissionsAsync();
    if (perm.status !== "granted") {
      const req = await ImagePicker.requestCameraPermissionsAsync();
      if (req.status !== "granted") {
        toast.error("Camera permission denied");
        return;
      }
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.9,
    });

    if (result.canceled) return;

    const next = result.assets.map((a) => ({
      id: String(uuid.v4()),
      uri: a.uri,
    }));
    addPhotos(category, next);
  }, [addPhotos, category]);

  const handleAddPhotos = () => {
    Alert.alert("Add Photos", "Choose an option", [
      {
        text: "Take Photo",
        onPress: takePhoto,
      },
      {
        text: "Choose from Gallery",
        onPress: pickFromGallery,
      },
      {
        text: "Cancel",
        style: "cancel",
      },
    ]);
  };

  return (
    <View className="mt-5">
      <CustomText size={14} className="text-black font-semibold mb-3">
        {title}
      </CustomText>
      {items.length > 0 && (
        <CustomText size={12} className="text-black/40 mb-3">
          Click on a photo to set it as the main property thumbnail
        </CustomText>
      )}

      <Pressable
        onPress={handleAddPhotos}
        className="h-[56px] rounded-[16px] border border-dashed border-primary bg-primary/5 flex-row items-center justify-center gap-2"
      >
        <Plus size={18} color="#2563EB" />
        <CustomText size={14} className="text-primary font-semibold">
          Add Photos
        </CustomText>
      </Pressable>

      {items.length ? (
        <View className="flex-row flex-wrap mt-4">
          {items.map((p) => (
            <PhotoThumb
              key={p.id}
              uri={p.uri}
              isThumbnail={thumbnailId === p.id}
              onRemove={() => removePhoto(category, p.id)}
              onSetThumbnail={() => setThumbnailId(p.id)}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
};

export default PhotoSection;
