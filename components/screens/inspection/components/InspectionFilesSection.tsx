import React from "react";
import { Pressable, View } from "react-native";
import { Plus } from "lucide-react-native";
import CustomText from "@/components/text/CustomText";
import PhotoThumb from "@/components/screens/post-property/components/PhotoThumb";

type ImageItem = {
  id: string;
  uri: string;
};

type FileItem = {
  id: string;
  name: string;
};

type InspectionFilesSectionProps = {
  onAdd: () => void;
  imageItems: ImageItem[];
  mainImageId: string | null;
  onSetMainImageId: (id: string) => void;
  onRemove: (id: string) => void;
  fileItems: FileItem[];
};

const InspectionFilesSection: React.FC<InspectionFilesSectionProps> = ({
  onAdd,
  imageItems,
  mainImageId,
  onSetMainImageId,
  onRemove,
  fileItems,
}) => {
  return (
    <View className="px-4 mt-8">
      <CustomText className="font-bold mb-3" size={18}>
        Add Inspection Files
      </CustomText>
      <Pressable
        onPress={onAdd}
        className="border border-dashed border-[#0039FF66] bg-[#F3F5FF] rounded-[28px] px-6 py-10 flex-row items-center justify-start gap-5 active:opacity-90"
      >
        <View className="w-7 h-7 rounded-full bg-primary items-center justify-center">
          <Plus size={18} color="#FFFFFF" />
        </View>
        <CustomText className="text-primary font-bold tracking-tight" size={16}>
          Drag or Select files
        </CustomText>
      </Pressable>

      {imageItems.length ? (
        <View className="flex-row flex-wrap mt-4">
          {imageItems.map((p) => (
            <PhotoThumb
              key={p.id}
              uri={p.uri}
              isThumbnail={mainImageId === p.id}
              onRemove={() => onRemove(p.id)}
              onSetThumbnail={() => onSetMainImageId(p.id)}
            />
          ))}
        </View>
      ) : null}

      {fileItems.length ? (
        <View className="mt-2 gap-2">
          {fileItems.map((f) => (
            <View
              key={f.id}
              className="flex-row items-center justify-between px-4 py-3 rounded-[14px] border border-[#C4C4C4] bg-white"
            >
              <CustomText className="flex-1 pr-3" size={14} numberOfLines={1}>
                {f.name}
              </CustomText>
              <Pressable
                onPress={() => onRemove(f.id)}
                className="px-3 py-1.5 rounded-full bg-black/5 active:opacity-90"
              >
                <CustomText size={12} className="text-black font-semibold">
                  Remove
                </CustomText>
              </Pressable>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
};

export default InspectionFilesSection;
