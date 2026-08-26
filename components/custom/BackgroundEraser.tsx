
import React, { useState, useEffect } from "react";
import {
  View,
  Dimensions,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import CustomText from "@/components/text/CustomText";
import useInsets from "@/hooks/useInsets";
import { removeBackground } from "@six33/react-native-bg-removal";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

type BackgroundEraserProps = {
  source: { uri: string } | number;
  onEraseComplete: (uri?: string) => void;
  onCancel: () => void;
};

const BackgroundEraser: React.FC<BackgroundEraserProps> = ({
  source,
  onEraseComplete,
  onCancel,
}) => {
  const [processedUri, setProcessedUri] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showOriginal, setShowOriginal] = useState(false);
  const [isSimulator, setIsSimulator] = useState(false);
  const { top } = useInsets();
  const sourceUri = typeof source === "number" ? source : source.uri;

  useEffect(() => {
    processImage();
  }, []);

  const processImage = async () => {
    if (typeof sourceUri !== "string") return;

    try {
      setIsProcessing(true);
      const resultUri = await removeBackground(sourceUri);
      
      // Check if the result is the same as original (simulator case)
      if (resultUri === sourceUri) {
        setIsSimulator(true);
      } else {
        setIsSimulator(false);
        setProcessedUri(resultUri);
      }
    } catch (error) {
      console.error("Background removal failed:", error);
      Alert.alert("Error", "Failed to remove background");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDone = () => {
    onEraseComplete(processedUri || (typeof sourceUri === "string" ? sourceUri : undefined));
  };

  return (
    <View className="flex-1 bg-white">
      {/* Header */}
      <View 
        className="flex-row items-center justify-between px-5 pb-[10px] bg-white border-b border-gray-100"
        style={{ paddingTop: top + 10 }}
      >
        <TouchableOpacity onPress={onCancel} className="p-[5px]">
          <Ionicons name="arrow-back" size={28} color="#000" />
        </TouchableOpacity>
        <CustomText className="text-black font-bold" size={20}>
          Erase Background
        </CustomText>
        <TouchableOpacity onPress={handleDone} className="p-[5px]">
          <Ionicons name="checkmark" size={28} color="#007AFF" />
        </TouchableOpacity>
      </View>

      {/* Image Preview Area */}
      <View className="flex-1 justify-center items-center bg-gray-50">
        {isProcessing ? (
          <View className="flex-1 justify-center items-center">
            <ActivityIndicator size="large" color="#007AFF" />
            <CustomText className="text-gray-500 mt-[10px]" size={16}>
              Removing background...
            </CustomText>
          </View>
        ) : isSimulator ? (
          <View className="flex-1 justify-center items-center px-10">
            <Ionicons name="phone-portrait-outline" size={60} color="#666" />
            <CustomText className="text-black font-bold mt-5 mb-[10px]" size={20}>
              Real Device Required
            </CustomText>
            <CustomText className="text-gray-500 text-center leading-6" size={16}>
              Background removal only works on physical devices (iOS 17+ or Android).
            </CustomText>
            <TouchableOpacity
              onPress={handleDone}
              className="bg-[#007AFF] px-10 py-[15px] rounded-xl mt-[30px] shadow-sm"
            >
              <CustomText className="text-white font-bold" size={16}>
                Use Original Image
              </CustomText>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={{ width: SCREEN_WIDTH, height: SCREEN_WIDTH }}
            activeOpacity={1}
            onPressIn={() => setShowOriginal(true)}
            onPressOut={() => setShowOriginal(false)}
          >
            <Image
              source={{
                uri: showOriginal
                  ? (typeof sourceUri === "string" ? sourceUri : "")
                  : (processedUri || (typeof sourceUri === "string" ? sourceUri : "")),
              }}
              className="w-full h-full bg-transparent"
              resizeMode="contain"
            />
          </TouchableOpacity>
        )}
      </View>

      {/* Controls */}
      {!isSimulator && (
        <View className="bg-white px-5 py-5 pb-[30px] border-t border-gray-100">
          <TouchableOpacity
            onPress={processImage}
            disabled={isProcessing}
            className={`py-[15px] rounded-xl items-center ${isProcessing ? 'bg-gray-100' : 'bg-[#007AFF]'} shadow-sm`}
          >
            <CustomText
              className={`font-bold ${isProcessing ? 'text-gray-400' : 'text-white'}`}
              size={16}
            >
              Retry
            </CustomText>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

export default BackgroundEraser;

