
import React from "react";
import { View, TouchableOpacity, Modal } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import CustomText from "@/components/text/CustomText";
import MultiSlider from "@ptomasroos/react-native-multi-slider";

type BrushSettingsProps = {
  brushSize: number;
  onBrushSizeChange: (size: number) => void;
  onClose: () => void;
};

const BrushSettings: React.FC<BrushSettingsProps> = ({
  brushSize,
  onBrushSizeChange,
  onClose,
}) => {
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
              Brush Settings
            </CustomText>
            <TouchableOpacity onPress={onClose} className="p-1">
              <Ionicons name="close" size={24} color="#8E8E93" />
            </TouchableOpacity>
          </View>

          <View className="flex-row justify-between items-center mb-4">
            <CustomText className="text-gray-700 font-medium" size={16}>
              Brush Size
            </CustomText>
            <View className="flex-row items-center flex-1 justify-end">
              <MultiSlider
                values={[brushSize]}
                sliderLength={200}
                onValuesChange={(values) => onBrushSizeChange(values[0])}
                min={5}
                max={100}
                step={1}
                trackStyle={{ backgroundColor: "#F2F2F7", height: 6, borderRadius: 3 }}
                selectedStyle={{ backgroundColor: "#007AFF" }}
                markerStyle={{
                  height: 24,
                  width: 24,
                  borderRadius: 12,
                  backgroundColor: "#FFFFFF",
                  borderWidth: 1,
                  borderColor: "#E5E5EA",
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.1,
                  shadowRadius: 4,
                  elevation: 3,
                }}
              />
              <CustomText className="text-gray-400 ml-3 w-10 text-right font-medium" size={14}>
                {brushSize}
              </CustomText>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

export default BrushSettings;

