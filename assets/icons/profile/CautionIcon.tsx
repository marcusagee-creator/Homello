import { SvgIconProps } from "@/types/assets";
import React from "react";
import Svg, { G, Path, Defs, ClipPath, Rect } from "react-native-svg";

const CautionIcon: React.FC<SvgIconProps> = ({ color, size, width, height }) => {
  return (
    <Svg
      width={size || width || 18}
      height={size || height || 18}
      viewBox="0 0 18 18"
      fill="none"
    >
      <G clipPath="url(#clip0_2111_12281)">
        <Path
          d="M9 1.875L0.75 16.125H17.25L9 1.875Z"
          stroke={color || "#0039FF"}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <Path
          d="M9 13.125V13.5M9 7.125L9.003 10.875"
          stroke={color || "#0039FF"}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_2111_12281">
          <Rect width="18" height="18" fill="white" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default React.memo(CautionIcon);
