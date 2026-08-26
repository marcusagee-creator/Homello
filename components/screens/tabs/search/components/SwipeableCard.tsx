import React from "react";
import { Dimensions } from "react-native";
import {
  GestureDetector,
  Gesture,
} from "react-native-gesture-handler";
import { scheduleOnRN } from "react-native-worklets";
import Animated, {
  useAnimatedStyle,
  withSpring,
  interpolate,
  Extrapolation,
  withTiming,
  SharedValue,
} from "react-native-reanimated";
import PropertyCard from "./item/PropertyCard";
import { Property } from "@/types/property";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.3;

export interface SwipeableCardProps {
  item: Property;
  stackIndex: number;
  translateX: SharedValue<number>;
  translateY: SharedValue<number>;
  onSwipeComplete: (direction: "left" | "right") => void;
  onPress?: (item: Property) => void;
  cardHeight: number
}

const SwipeableCard: React.FC<SwipeableCardProps> = ({
  item,
  stackIndex,
  translateX,
  translateY,
  onSwipeComplete,
  onPress,
  cardHeight
}) => {
  const isTopCard = stackIndex === 0;
  const imageGesture = Gesture.Native();

  const cardStyle = useAnimatedStyle(() => {
    if (!isTopCard) {
      // Cards behind the top one
      const scale = interpolate(
        translateX.value,
        [-SCREEN_WIDTH, 0, SCREEN_WIDTH],
        [1, 1 - stackIndex * 0.05, 1],
        Extrapolation.CLAMP,
      );

      const translateYOffset = interpolate(
        translateX.value,
        [-SCREEN_WIDTH, 0, SCREEN_WIDTH],
        [0, -stackIndex * 25, 0], // Cards stack upwards
        Extrapolation.CLAMP,
      );

      return {
        transform: [{ scale }, { translateY: translateYOffset }],
        zIndex: -stackIndex,
      };
    }

    // Top card animation
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        {
          rotate: `${interpolate(
            translateX.value,
            [-SCREEN_WIDTH, 0, SCREEN_WIDTH],
            [-15, 0, 15],
          )}deg`,
        },
      ],
      zIndex: 100,
    };
  });

  const gesture = Gesture.Pan()
    .requireExternalGestureToFail(imageGesture)
    .onUpdate((event) => {
      translateX.value = event.translationX;
      translateY.value = event.translationY;
    })
    .onEnd((event) => {
      if (Math.abs(event.translationX) > SWIPE_THRESHOLD) {
        const direction = event.translationX > 0 ? "right" : "left";
        const targetX =
          direction === "right" ? SCREEN_WIDTH + 100 : -SCREEN_WIDTH - 100;

        translateX.value = withTiming(targetX, {}, () => {
          scheduleOnRN(onSwipeComplete, direction);
        });
      } else {
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
      }
    });

  const tapGesture = Gesture.Tap()
    .maxDistance(10)
    .onEnd((_, success) => {
      if (!success || !onPress) return;
      scheduleOnRN(onPress, item);
    });

  const composedGesture = isTopCard
    ? onPress
      ? Gesture.Exclusive(gesture, tapGesture)
      : gesture
    : Gesture.Tap();

  return (
    <GestureDetector gesture={composedGesture}>
      <Animated.View
        style={[
          {
            position: "absolute",
            width: "100%",
            height: cardHeight,
            top: 0,
          },
          cardStyle,
        ]}
        className={` flex-1`}
      >
        <PropertyCard item={item} imageGesture={imageGesture} />
      </Animated.View>
    </GestureDetector>
  );
};

export default SwipeableCard;
