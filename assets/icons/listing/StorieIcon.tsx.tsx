import { SvgIconProps } from "@/types/assets";
import React from "react";
import Svg, { G, Path, Defs, Rect, ClipPath } from "react-native-svg";

const StorieIcon: React.FC<SvgIconProps> = ({
  color = "black",
  size,
  width,
  height,
}) => {
  const w = size || width || 20;
  const h = size || height || 20;
  return (
    <Svg width={w} height={h} viewBox="0 0 20 20" fill="none">
      <G opacity="0.6" clipPath="url(#clip0_1150_16331)">
        <Path
          d="M2.5 13.75L10 18.125L17.5 13.75"
          stroke={color}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M2.5 10L10 14.375L17.5 10"
          stroke={color}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M2.5 6.25L10 10.625L17.5 6.25L10 1.875L2.5 6.25Z"
          stroke={color}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_1150_16331">
          <Rect width="20" height="20" fill="white" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default React.memo(StorieIcon);
