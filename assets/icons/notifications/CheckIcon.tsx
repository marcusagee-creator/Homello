import React from "react";
import { SvgIconProps } from "@/types/assets";
import Svg, { G, Path, Defs, ClipPath, Rect } from "react-native-svg";

type Props = SvgIconProps & {
  opacity?: number;
};

const CheckIcon: React.FC<Props> = ({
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
      <G opacity={opacity} clipPath="url(#clip0_check_icon)">
        <Path
          d="M2.8125 10.125L6.75 14.0625L15.75 5.0625"
          stroke={color}
          strokeWidth={1.3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_check_icon">
          <Rect width={18} height={18} fill="white" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default React.memo(CheckIcon);
