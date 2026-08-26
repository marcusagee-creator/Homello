import React, { useState } from "react";
import { View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useSharedValue } from "react-native-reanimated";
import { Property } from "@/types/property";
import SwipeableCard from "./SwipeableCard";

interface SwipeViewProps {
  data: Property[];
  onSwipeLeft?: (item: Property) => void;
  onSwipeRight?: (item: Property) => void;
  onCardPress?: (item: Property) => void;
  cardHeight: number;
  onEndReached?: () => void;
}

const SwipeView: React.FC<SwipeViewProps> = ({
  data,
  onSwipeLeft,
  onSwipeRight,
  onCardPress,
  cardHeight,
  onEndReached,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);

  const handleSwipeComplete = (direction: "left" | "right") => {
    const item = data[currentIndex];
    if (direction === "left") {
      onSwipeLeft?.(item);
    } else {
      onSwipeRight?.(item);
    }

    const nextIndex = currentIndex + 1;
    setCurrentIndex(nextIndex);

    // If we are close to the end (e.g., 2 items left), trigger onEndReached
    if (nextIndex >= data.length - 2) {
      onEndReached?.();
    }

    translateX.value = 0;
    translateY.value = 0;
  };

  // If we've gone through all items, show nothing or a placeholder
  if (currentIndex >= data.length) {
    return (
      <View
        style={{ height: 300, alignItems: "center", justifyContent: "center" }}
      />
    );
  }

  // We only render the current card and the next 2 (for the stack effect)
  const visibleItems = data.slice(currentIndex, currentIndex + 3).reverse();

  return (
    <GestureHandlerRootView
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {visibleItems.map((item, index) => {
        // Calculate actual index relative to the current stack
        // visibleItems is reversed, so the last element is the top card (currentIndex)
        const stackIndex = visibleItems.length - 1 - index;
        const actualItemIndex = currentIndex + (visibleItems.length - 1 - index);

        return (
          <SwipeableCard
            key={`${item.id}-${actualItemIndex}`}
            item={item}
            stackIndex={stackIndex}
            translateX={translateX}
            translateY={translateY}
            onSwipeComplete={handleSwipeComplete}
            onPress={onCardPress}
            cardHeight={cardHeight}
          />
        );
      })}
    </GestureHandlerRootView>
  );
};

export default SwipeView;
