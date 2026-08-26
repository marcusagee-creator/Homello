import React from "react";
import { View } from "react-native";
import CustomText from "@/components/text/CustomText";
import CustomButton from "@/components/button/CustomButton";
import { Upload } from "lucide-react-native";

type Props = {
  onUpload: () => void;
  isUploading: boolean;
};

const AwaitingDocumentSection = ({ onUpload, isUploading }: Props) => (
  <View className="mb-6">
    <CustomText className="font-bold mb-2" size={18}>
      Upload Signed Contract
    </CustomText>
    <CustomText className="text-gray-500 mb-4" size={14}>
      Upload one PDF or image file. The backend will attach it, move the contract to extracting, and compute the draft timeline in the background.
    </CustomText>
    <CustomButton
      className="flex-row items-center justify-center gap-2"
      onPress={onUpload}
      loading={isUploading}
    >
      {!isUploading && (
        <>
          <Upload size={20} color="#fff" />
          <CustomText className="text-white font-bold" size={16}>
            Upload Contract
          </CustomText>
        </>
      )}
    </CustomButton>
  </View>
);

export default AwaitingDocumentSection;
