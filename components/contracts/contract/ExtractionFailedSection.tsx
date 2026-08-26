import React from "react";
import { View } from "react-native";
import { XCircle } from "lucide-react-native";
import CustomText from "@/components/text/CustomText";
import StatusActionButton from "./StatusActionButton";
import type { ContractExtractionMeta } from "@/lib/services/contractService";

type Props = {
  extraction?: ContractExtractionMeta;
  onRetry: () => void;
  onReupload: () => void;
  isRetrying: boolean;
  isUploading: boolean;
};

const ExtractionFailedSection = ({
  extraction,
  onRetry,
  onReupload,
  isRetrying,
  isUploading,
}: Props) => (
  <View className="mb-6">
    <View className="flex-row items-center mb-4 p-4 bg-red-50 rounded-2xl border border-red-100">
      <XCircle size={24} color="#ef4444" />
      <CustomText className="ml-3 font-medium text-red-700" size={16}>
        Extraction Failed
      </CustomText>
    </View>
    {extraction?.failureReason && (
      <CustomText className="text-gray-700 mb-4" size={14}>
        {extraction.failureReason}
      </CustomText>
    )}
    <View className="flex-row gap-3">
      <StatusActionButton
        label="Retry Extraction"
        onPress={onRetry}
        loading={isRetrying}
      />
      <StatusActionButton
        label="Re-upload Document"
        variant="secondary"
        onPress={onReupload}
        loading={isUploading}
      />
    </View>
  </View>
);

export default ExtractionFailedSection;
