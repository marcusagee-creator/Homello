import React from "react";
import { Text as RNText, TextProps, TextStyle } from "react-native";
import { useResponsiveFontSize } from "@/font";
import { cn } from "@/utils/cn";
type SizeName = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
type WeightName = "regular" | "medium" | "semibold" | "bold" | "black";
type Props = TextProps & {
  size?: SizeName | number;
  weight?: WeightName;
  color?: string;
  align?: "left" | "center" | "right";
  className?: string;
  children: React.ReactNode;
};
const sizeMap: Record<SizeName, number> = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 22,
  "2xl": 26,
};
const weightMap: Record<WeightName, TextStyle["fontWeight"]> = {
  regular: "400",
  medium: "500",
  semibold: "600",
  bold: "700",
  black: "900",
};
const CustomText: React.FC<Props> = ({
  size = "md",
  weight,
  color,
  align,
  className,
  style,
  children,
  ...rest
}) => {
  const baseSize = typeof size === "number" ? size : sizeMap[size];
  const fontSize = useResponsiveFontSize(baseSize);
  const fontWeight = weight ? weightMap[weight] : null;
  const computedStyle: TextStyle = {
    fontSize,
    ...(fontWeight && { fontWeight }),
    ...(color && { color }),
    ...(align && { textAlign: align }),
  };
  return (
    <RNText
      {...rest}
      allowFontScaling={false}
      className={cn("tracking-tight",className)}
      style={[computedStyle, style]}
    >
      {children}
    </RNText>
  );
};
export default CustomText;
