import React from "react";
import { View, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import CustomText from "@/components/text/CustomText";
import useInsets from "@/hooks/useInsets";

type UndoRedoButtonsProps = {
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
};

const UndoRedoButtons: React.FC<UndoRedoButtonsProps> = ({
  onUndo,
  onRedo,
  canUndo,
  canRedo,
}) => {
  const { top } = useInsets();
  return (
    <View
      style={{ top: top + 70 }}
      className="absolute left-0 right-0 flex-row justify-center gap-6 z-40"
    >
      <TouchableOpacity
        className={`px-6 py-2 items-center rounded-xl bg-white shadow-md ${!canUndo ? "opacity-30" : ""}`}
        onPress={onUndo}
        disabled={!canUndo}
      >
        <Ionicons
          name="arrow-undo"
          size={24}
          color={canUndo ? "#1F2937" : "#9CA3AF"}
        />
        <CustomText
          className={`mt-1 ${canUndo ? "text-gray-600 font-medium" : "text-gray-500"}`}
          size={12}
        >
          Undo
        </CustomText>
      </TouchableOpacity>

      <TouchableOpacity
        className={`px-6 py-2 items-center rounded-xl bg-white shadow-md ${!canRedo ? "opacity-30" : ""}`}
        onPress={onRedo}
        disabled={!canRedo}
      >
        <Ionicons
          name="arrow-redo"
          size={24}
          color={canRedo ? "#1F2937" : "#9CA3AF"}
        />
        <CustomText
          className={`mt-1 ${canRedo ? "text-gray-600 font-medium" : "text-gray-500"}`}
          size={12}
        >
          Redo
        </CustomText>
      </TouchableOpacity>
    </View>
  );
};

export default UndoRedoButtons;
