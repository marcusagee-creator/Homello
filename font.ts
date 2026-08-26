// save this code in font.ts file and import getFontSize() where you required
import { Dimensions, PixelRatio, useWindowDimensions } from "react-native";

// const { width: INITIAL_WIDTH, height: INITIAL_HEIGHT } = Dimensions.get("window");
const BASE_WIDTH = 375;

// Font scaling configuration
const fontConfig = {
  phone: {
    small: { min: 0.85, max: 1 },
    medium: { min: 0.9, max: 1.05 },
    large: { min: 1, max: 1.15 },
  },
  tablet: {
    small: { min: 1.1, max: 1.2 },
    medium: { min: 1.2, max: 1.2 },
    large: { min: 1.3, max: 1.3 },
  },
};

// Detect if device is a phone or tablet using shortest dimension
export const getDeviceType = (width: number, height: number): "phone" | "tablet" => {
  const shortestDimension = Math.min(width, height);
  if (shortestDimension >= 600) {
    return "tablet";
  }
  return "phone";
};

// Determine Screen Size Category
const getScreenSizeCategory = (scale: number): "small" | "medium" | "large" => {
  if (scale < 350) return "small";
  if (scale > 500) return "large";
  return "medium";
};

// Core logic for calculating font size
export const calculateFontSize = (size: number, width: number, height: number): number => {
  const scale = Math.min(width, height);
  const deviceType = getDeviceType(width, height);
  const screenCategory = getScreenSizeCategory(scale);
  const config = fontConfig[deviceType][screenCategory];

  // Calculate scale factor
  const scaleFactor = scale / BASE_WIDTH;
  const clampedScaleFactor = Math.min(
    Math.max(scaleFactor, config.min),
    config.max
  );

  let newSize = size * clampedScaleFactor;

  // Adjust for tablets
  if (deviceType === "tablet") {
    newSize *= 1.1;
  }

  return Math.round(PixelRatio.roundToNearestPixel(newSize));
};

/**
 * Hook to get responsive font size that updates on window change
 */
export const useResponsiveFontSize = (size: number): number => {
  const { width, height } = useWindowDimensions();
  return calculateFontSize(size, width, height);
};

// Legacy support for non-hook usage (won't auto-update)
export const getFontSize = (size: number): number => {
  const { width, height } = Dimensions.get("window");
  return calculateFontSize(size, width, height);
};

// Adjust Font Config Dynamically
export const adjustFontConfig = (
  deviceType: "phone" | "tablet",
  sizeCategory: "small" | "medium" | "large",
  minScale: number,
  maxScale: number,
) => {
  fontConfig[deviceType][sizeCategory] = { min: minScale, max: maxScale };
};

