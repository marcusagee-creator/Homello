import React from "react";
import { SvgIconProps } from "@/types/assets";
import Svg, { G, Path, Defs, ClipPath, Rect } from "react-native-svg";

const SeenIcon: React.FC<SvgIconProps> = ({
  color = "#0039FF",
  size,
  width,
  height,
}) => {
  const w = size || width || 16;
  const h = size || height || 16;
  return (
    <Svg width={w} height={h} viewBox="0 0 16 16" fill="none">
      <G clipPath="url(#clip0_1137_12606)">
        <Path
          d="M1 8.14312L3.4 10.5L9 5"
          stroke={color}
          strokeWidth={1.3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M7.87305 9L9.40055 10.5L15.0005 5"
          stroke={color}
          strokeWidth={1.3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_1137_12606">
          <Rect width={16} height={16} fill="white" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default React.memo(SeenIcon);
