import React from "react";
import { SvgIconProps } from "@/types/assets";
import Svg, { G, Path, Defs, ClipPath, Rect } from "react-native-svg";

const CloseIcon: React.FC<SvgIconProps> = ({
  color = "black",
  size,
  width,
  height,
}) => {
  const w = size || width || 12;
  const h = size || height || 12;
  return (
    <Svg width={w} height={h} viewBox="0 0 12 12" fill="none">
      <G  clipPath="url(#clip0_1137_12148)">
        <Path
          d="M9.375 2.625L2.625 9.375"
          stroke={color}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M9.375 9.375L2.625 2.625"
          stroke={color}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_1137_12148">
          <Rect width={12} height={12} fill="white" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default React.memo(CloseIcon);
