import React from "react";
import { View } from "react-native";
import CustomText from "@/components/text/CustomText";
import StatusActionButton from "./StatusActionButton";
import { formatDateLabel } from "./contractUtils";
import type { ContractDocument } from "@/lib/services/contractService";

type Props = {
  document: ContractDocument;
  onReplace: () => void;
  isUploading: boolean;
};

const decodeFileName = (name: string | undefined | null): string => {
  if (!name) return "";
  try {
    return decodeURIComponent(name.replace(/\+/g, " "));
  } catch {
    return name;
  }
};

const ContractDocumentCard = ({ document, onReplace, isUploading }: Props) => (
  <View className="mb-6 p-4 border border-gray-200 rounded-2xl bg-gray-50">
    <View className="flex-row justify-between items-start mb-1 gap-3">
      <View className="flex-1">
        <CustomText className="font-bold" size={16}>
          Uploaded document
        </CustomText>
        <CustomText className="text-gray-700" size={14}>
          {decodeFileName(document.originalFileName)}
        </CustomText>
        <CustomText className="text-gray-500 mt-1" size={12}>
          {document.mimeType} · Uploaded {formatDateLabel(document.uploadedAt)}
        </CustomText>
      </View>
    </View>
    <View className="mt-3 flex-row gap-3">
      <StatusActionButton
        label="Replace Document"
        variant="secondary"
        onPress={onReplace}
        loading={isUploading}
      />
    </View>
  </View>
);

export default ContractDocumentCard;
