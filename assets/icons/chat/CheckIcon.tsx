import React from "react";
import { SvgIconProps } from "@/types/assets";
import Svg, { G, Path, Defs, ClipPath, Rect } from "react-native-svg";

const CheckIcon: React.FC<SvgIconProps> = ({
  color = "#0039FF",
  size,
  width,
  height,
}) => {
  const w = size || width || 16;
  const h = size || height || 16;
  return (
    <Svg width={w} height={h} viewBox="0 0 16 16" fill="none">
      <G clipPath="url(#clip0_1137_12356)">
        <Path
          d="M2.5 9L6 12.5L14 4.5"
          stroke={color}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_1137_12356">
          <Rect width={16} height={16} fill="white" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default React.memo(CheckIcon);
