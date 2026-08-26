
import React from "react";
import {
  View,
  TouchableOpacity,
  ScrollView,
  Modal,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import CustomText from "@/components/text/CustomText";
import * as ImagePicker from "expo-image-picker";

const COLOR_OPTIONS = [
  "#FFFFFF",
  "#000000",
  "#FF0000",
  "#00FF00",
  "#0000FF",
  "#FFFF00",
  "#00FFFF",
  "#FF00FF",
  "#808080",
  "#FFA500",
];

type BackgroundSelectorProps = {
  backgroundColor?: string;
  backgroundUri?: string;
  onBackgroundColorChange: (color: string) => void;
  onBackgroundUriChange: (uri: string | undefined) => void;
  onClose: () => void;
};

const BackgroundSelector: React.FC<BackgroundSelectorProps> = ({
  backgroundColor,
  backgroundUri,
  onBackgroundColorChange,
  onBackgroundUriChange,
  onClose,
}) => {
  const handlePickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      onBackgroundUriChange(result.assets[0].uri);
    }
  };

  return (
    <Modal
      transparent={true}
      animationType="slide"
      visible={true}
      onRequestClose={onClose}
    >
      <TouchableOpacity
        className="flex-1 bg-black/40 justify-end"
        activeOpacity={1}
        onPress={onClose}
      >
        <View className="bg-white px-5 py-4 rounded-t-2xl shadow-xl" onStartShouldSetResponder={() => true}>
          <View className="flex-row justify-between items-center mb-6">
            <CustomText className="text-gray-900 font-semibold" size={18}>
              Background
            </CustomText>
            <TouchableOpacity onPress={onClose} className="p-1">
              <Ionicons name="close" size={24} color="#8E8E93" />
            </TouchableOpacity>
          </View>

          <View className="mb-6">
            <CustomText className="text-gray-700 mb-3 font-medium" size={16}>
              Solid Color
            </CustomText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-5">
              <View className="flex-row px-5 gap-3">
                {COLOR_OPTIONS.map((color, index) => (
                  <TouchableOpacity
                    key={index}
                    style={{ backgroundColor: color }}
                    className={`w-11 h-11 rounded-full border border-gray-100 ${
                      backgroundColor === color && !backgroundUri 
                        ? "border-[#007AFF] border-4" 
                        : ""
                    }`}
                    onPress={() => {
                      onBackgroundColorChange(color);
                      onBackgroundUriChange(undefined);
                    }}
                  />
                ))}
              </View>
            </ScrollView>
          </View>

          <View className="mb-6">
            <CustomText className="text-gray-700 mb-3 font-medium" size={16}>
              Image
            </CustomText>
            <TouchableOpacity className="flex-row items-center bg-gray-50 px-4 py-3 rounded-xl border border-gray-100 gap-2" onPress={handlePickImage}>
              <Ionicons name="image-outline" size={24} color="#007AFF" />
              <CustomText className="text-[#007AFF] font-medium" size={16}>
                {backgroundUri ? "Change Background Image" : "Choose Background Image"}
              </CustomText>
            </TouchableOpacity>
            {backgroundUri && (
              <TouchableOpacity
                className="mt-3 self-start px-1"
                onPress={() => onBackgroundUriChange(undefined)}
              >
                <CustomText className="text-red-500 font-medium" size={14}>
                  Remove Background Image
                </CustomText>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

export default BackgroundSelector;

