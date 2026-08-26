import React from "react";
import { Pressable, TextInput, View } from "react-native";
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  ChevronDown,
} from "lucide-react-native";
import CustomText from "@/components/text/CustomText";
import { cn } from "@/utils/cn";
import PhotoThumb from "@/components/screens/post-property/components/PhotoThumb";

export type ReportSection = {
  title: string;
  status: "success" | "warning";
};

export const reportStatusOptions = [
  "Good",
  "Needs Repair",
  "Major Issue",
] as const;
export type ReportStatusOption = (typeof reportStatusOptions)[number];

type ReportSectionCardProps = {
  section: ReportSection;
  isExpanded: boolean;
  onToggle: () => void;
  onAddPhotos: () => void;
  selectedStatus?: ReportStatusOption | null;
  onSelectStatus: (status: ReportStatusOption) => void;
  photos: { id: string; uri: string }[];
  mainPhotoId: string | null;
  onSetMainPhotoId: (id: string) => void;
  onRemovePhoto: (id: string) => void;
  notes?: string;
  onNotesChange?: (notes: string) => void;
};

const ReportSectionCard: React.FC<ReportSectionCardProps> = ({
  section,
  isExpanded,
  onToggle,
  onAddPhotos,
  selectedStatus,
  onSelectStatus,
  photos,
  mainPhotoId,
  onSetMainPhotoId,
  onRemovePhoto,
  notes = "",
  onNotesChange,
}) => {
  return (
    <View className="bg-white border border-[#C4C4C4] rounded-[24px] overflow-hidden">
      <Pressable
        onPress={onToggle}
        className="flex-row items-center justify-between p-4"
      >
        <View className="flex-row items-center gap-3">
          {section.status === "success" ? (
            <CheckCircle2 size={28} color="#FFFFFF" fill="#0039FF" />
          ) : (
            <AlertTriangle size={28} color="#FFFFFF" fill="#0039FF" />
          )}
          <CustomText className="font-medium" size={16}>
            {section.title}
          </CustomText>
        </View>
        <View
          className="w-8 h-8 items-center justify-center"
          style={{
            transform: [{ rotate: isExpanded ? "180deg" : "0deg" }],
          }}
        >
          <ChevronDown size={24} color="#000000" strokeWidth={3} />
        </View>
      </Pressable>

      {isExpanded && (
        <View className="px-4 pb-4 pt-1 gap-3">
          <View className="flex-row gap-4">
            {reportStatusOptions.map((status) => (
              <Pressable
                key={status}
                onPress={() => onSelectStatus(status)}
                className={cn(
                  "px-4 py-2 rounded-full border",
                  status === selectedStatus
                    ? "bg-[#D9D9D9] border-primary"
                    : "bg-white border-[#C4C4C4]",
                )}
              >
                <CustomText size={12}>{status}</CustomText>
              </Pressable>
            ))}
          </View>
          <TextInput
            placeholder="Notes (optional)"
            className="p-4 border border-[#C4C4C4] rounded-[12px] h-[100px] text-left align-top"
            multiline
            value={notes}
            onChangeText={onNotesChange}
          />
          <Pressable
            onPress={onAddPhotos}
            className="self-start flex-row items-center gap-3 px-4 py-2 rounded-full border border-primary bg-[#D9D9D9] active:opacity-90"
          >
            <Camera size={16} color="#0039FF" />
            <CustomText className="text-primary font-medium" size={12}>
              Add Photos
            </CustomText>
          </Pressable>

          {photos.length ? (
            <View className="flex-row flex-wrap">
              {photos.map((p) => (
                <PhotoThumb
                  key={p.id}
                  uri={p.uri}
                  isThumbnail={mainPhotoId === p.id}
                  onRemove={() => onRemovePhoto(p.id)}
                  onSetThumbnail={() => onSetMainPhotoId(p.id)}
                />
              ))}
            </View>
          ) : null}
        </View>
      )}
    </View>
  );
};

export default ReportSectionCard;
