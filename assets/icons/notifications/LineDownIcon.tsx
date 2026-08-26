import React from "react";
import { SvgIconProps } from "@/types/assets";
import Svg, { G, Path, Defs, ClipPath, Rect } from "react-native-svg";

type Props = SvgIconProps & {
  opacity?: number;
};

const LineDownIcon: React.FC<Props> = ({
  color = "black",
  opacity = 0.6,
  size,
  width,
  height,
}) => {
  const w = size || width || 18;
  const h = size || height || 18;
  return (
    <Svg width={w} height={h} viewBox="0 0 18 18" fill="none">
      <G opacity={opacity} clipPath="url(#clip0_line_down_icon)">
        <Path
          d="M16.3125 13.5L9.5625 6.75L6.75 9.5625L1.6875 4.5"
          stroke={color}
          strokeWidth={1.3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M16.3125 9V13.5H11.8125"
          stroke={color}
          strokeWidth={1.3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_line_down_icon">
          <Rect width={18} height={18} fill="white" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default React.memo(LineDownIcon);
