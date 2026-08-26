import { SvgIconProps } from "@/types/assets";
import React from "react";
import Svg, { Path } from "react-native-svg";

const StarSharpIcon: React.FC<SvgIconProps> = ({
  color = "#0039FF",
  fill = "none",
  size,
  width,
  height,
  style,
}) => {
  const w = size || width || 32;
  const h = size || height || 32;
  const isFilled = fill !== "none";
  const fillColor = isFilled ? fill || color : "none";

  return (
    <Svg width={w} height={h} viewBox="0 0 45 45" fill="none" style={style}>
      <Path
        d="M10.9219 39.375L15.2812 25.125L3.75 16.875H18L22.5 1.875L27 16.875H41.25L29.7188 25.125L34.0781 39.375L22.5 30.5625L10.9219 39.375Z"
        fill={fillColor}
        stroke={isFilled ? "none" : color}
        strokeWidth={2.25}
        strokeLinejoin="round"
      />
    </Svg>
  );
};

export default React.memo(StarSharpIcon);
