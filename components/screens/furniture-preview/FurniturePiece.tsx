import React, { useEffect } from "react";
import { View, Image, TouchableOpacity } from "react-native";
import { RotateCcw } from "lucide-react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  runOnJS,
} from "react-native-reanimated";
import CustomText from "@/components/text/CustomText";

type FurnitureItem = {
  id: string;
  uri: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
};

type FurniturePieceProps = {
  item: FurnitureItem;
  isSelected: boolean;
  isExporting: boolean;
  onSelect: () => void;
  onUpdate: (updates: Partial<FurnitureItem>) => void;
  onReset: () => void;
  onDelete: () => void;
};

const FurniturePiece: React.FC<FurniturePieceProps> = ({
  item,
  isSelected,
  isExporting,
  onSelect,
  onUpdate,
  onReset,
  onDelete,
}) => {
  console.log("FurniturePiece rendering with item.uri:", item.uri);

  const translateX = useSharedValue(item.x);
  const translateY = useSharedValue(item.y);
  const scale = useSharedValue(item.scale);
  const rotation = useSharedValue(item.rotation);

  useEffect(() => {
    console.log("Syncing shared values with item:", item);
    translateX.value = item.x;
    translateY.value = item.y;
    scale.value = item.scale;
    rotation.value = item.rotation;
  }, [item]);

  const startTranslationX = useSharedValue(0);
  const startTranslationY = useSharedValue(0);
  const startScale = useSharedValue(1);
  const startRotation = useSharedValue(0);

  const handlePanEnd = (x: number, y: number) => {
    console.log("Pan ended, updating state to x:", x, "y:", y);
    onUpdate({ x, y });
  };

  const handlePinchEnd = (newScale: number) => {
    console.log("Pinch ended, updating state to scale:", newScale);
    onUpdate({ scale: newScale });
  };

  const handleRotationEnd = (newRotation: number) => {
    console.log("Rotation ended, updating state to rotation:", newRotation);
    onUpdate({ rotation: newRotation });
  };

  const handleRotateLeft = () => {
    const newRotation = rotation.value - (Math.PI / 8);
    rotation.value = newRotation;
    onUpdate({ rotation: newRotation });
  };

  const handleRotateRight = () => {
    const newRotation = rotation.value + (Math.PI / 8);
    rotation.value = newRotation;
    onUpdate({ rotation: newRotation });
  };

  const handleScaleUp = () => {
    const newScale = scale.value + 0.1;
    scale.value = newScale;
    onUpdate({ scale: newScale });
  };

  const handleScaleDown = () => {
    const newScale = Math.max(0.2, scale.value - 0.1);
    scale.value = newScale;
    onUpdate({ scale: newScale });
  };

  const panGesture = Gesture.Pan()
    .onStart(() => {
      console.log("Pan gesture started");
      startTranslationX.value = translateX.value;
      startTranslationY.value = translateY.value;
    })
    .onUpdate((e) => {
      console.log("Pan gesture update - translationX:", e.translationX, "translationY:", e.translationY);
      translateX.value = startTranslationX.value + e.translationX;
      translateY.value = startTranslationY.value + e.translationY;
    })
    .onEnd(() => {
      console.log("Pan gesture ended, translateX:", translateX.value, "translateY:", translateY.value);
      runOnJS(handlePanEnd)(translateX.value, translateY.value);
    });

  const pinchGesture = Gesture.Pinch()
    .onStart(() => {
      console.log("Pinch gesture started");
      startScale.value = scale.value;
    })
    .onUpdate((e) => {
      console.log("Pinch gesture update - scale:", e.scale);
      scale.value = startScale.value * e.scale;
    })
    .onEnd(() => {
      console.log("Pinch gesture ended, scale:", scale.value);
      runOnJS(handlePinchEnd)(scale.value);
    });

  const rotationGesture = Gesture.Rotation()
    .onStart(() => {
      console.log("Rotation gesture started");
      startRotation.value = rotation.value;
    })
    .onUpdate((e) => {
      console.log("Rotation gesture update - rotation:", e.rotation);
      rotation.value = startRotation.value + e.rotation;
    })
    .onEnd(() => {
      console.log("Rotation gesture ended, rotation:", rotation.value);
      runOnJS(handleRotationEnd)(rotation.value);
    });

  const composedGesture = Gesture.Simultaneous(panGesture, pinchGesture, rotationGesture);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { scale: scale.value },
        { rotate: `${rotation.value}rad` },
      ],
    };
  });

  return (
    <View
      style={{
        position: "absolute",
        left: 0,
        top: 0,
      }}
    >
      <GestureDetector gesture={composedGesture}>
        <Animated.View style={[animatedStyle]}>
          <TouchableOpacity
            activeOpacity={1}
            onPress={!isExporting ? onSelect : undefined}
            className="relative"
          >
            <Image
              source={{ uri: item.uri }}
              style={{ width: 200, height: 200 }}
              resizeMode="contain"
              onLoadStart={() => console.log("FurniturePiece Image onLoadStart")}
              onLoad={() => console.log("FurniturePiece Image onLoad")}
              onError={(e) => console.error("FurniturePiece Image onError:", e.nativeEvent.error)}
            />
            {isSelected && !isExporting && (
              <>
                <View className="absolute -top-16 left-1/2 -translate-x-1/2 flex-row gap-2">
                  <TouchableOpacity
                    onPress={onReset}
                    className="w-10 h-10 rounded-full bg-gray-500 items-center justify-center"
                  >
                    <RotateCcw size={20} color="white" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={onDelete}
                    className="w-10 h-10 rounded-full bg-red-500 items-center justify-center"
                  >
                    <CustomText className="text-white font-bold" size={16}>
                      ×
                    </CustomText>
                  </TouchableOpacity>
                </View>

                <View className="absolute -bottom-16 left-1/2 -translate-x-1/2 flex-row gap-2">
                  <TouchableOpacity
                    onPress={handleScaleDown}
                    className="w-10 h-10 rounded-full bg-blue-500 items-center justify-center"
                  >
                    <CustomText className="text-white font-bold" size={20}>
                      −
                    </CustomText>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleRotateLeft}
                    className="w-10 h-10 rounded-full bg-blue-500 items-center justify-center"
                  >
                    <CustomText className="text-white font-bold" size={16}>
                      ↺
                    </CustomText>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleRotateRight}
                    className="w-10 h-10 rounded-full bg-blue-500 items-center justify-center"
                  >
                    <CustomText className="text-white font-bold" size={16}>
                      ↻
                    </CustomText>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleScaleUp}
                    className="w-10 h-10 rounded-full bg-blue-500 items-center justify-center"
                  >
                    <CustomText className="text-white font-bold" size={20}>
                      +
                    </CustomText>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </TouchableOpacity>
        </Animated.View>
      </GestureDetector>
    </View>
  );
};

export default FurniturePiece;
