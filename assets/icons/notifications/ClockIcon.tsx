import React from "react";
import { SvgIconProps } from "@/types/assets";
import Svg, { G, Path, Defs, ClipPath, Rect } from "react-native-svg";

type Props = SvgIconProps & {
  opacity?: number;
};

const ClockIcon: React.FC<Props> = ({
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
      <G opacity={opacity} clipPath="url(#clip0_clock_icon)">
        <Path
          d="M9 15.75C12.4173 15.75 15.1875 12.9798 15.1875 9.5625C15.1875 6.14524 12.4173 3.375 9 3.375C5.58274 3.375 2.8125 6.14524 2.8125 9.5625C2.8125 12.9798 5.58274 15.75 9 15.75Z"
          stroke={color}
          strokeWidth={1.3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M3.9375 2.25L1.6875 4.5"
          stroke={color}
          strokeWidth={1.3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M14.0625 2.25L16.3125 4.5"
          stroke={color}
          strokeWidth={1.3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M9 5.625V9.5625H12.9375"
          stroke={color}
          strokeWidth={1.3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_clock_icon">
          <Rect width={18} height={18} fill="white" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default React.memo(ClockIcon);
