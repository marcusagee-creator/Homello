import React from "react";
import { SvgIconProps } from "@/types/assets";
import Svg, { Path } from "react-native-svg";

const SentIcon: React.FC<SvgIconProps> = ({
  color = "#6B7280",
  size,
  width,
  height,
}) => {
  const w = size || width || 16;
  const h = size || height || 16;
  return (
    <Svg width={w} height={h} viewBox="0 0 16 16" fill="none">
      <Path
        d="M3 8.14312L5.4 10.5L11 5"
        stroke={color}
        strokeWidth={1.3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

export default React.memo(SentIcon);
