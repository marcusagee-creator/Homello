import { SvgIconProps } from "@/types/assets";
import React from "react";
import Svg, { G, Path, Defs, ClipPath, Rect } from "react-native-svg";

const UserIcon: React.FC<SvgIconProps> = ({
  color = "black",
  size,
  width,
  height,
  fill,
}) => {
  const w = size || width || 26;
  const h = size || height || 26;
  const isFilled = !!fill && fill !== "none";

  return (
    <Svg width={w} height={h} viewBox="0 0 26 26" fill="none">
      <G clipPath="url(#clip0_2034_10409)">
        <Path
          d="M13 16.25C16.5899 16.25 19.5 13.3399 19.5 9.75C19.5 6.16015 16.5899 3.25 13 3.25C9.41015 3.25 6.5 6.16015 6.5 9.75C6.5 13.3399 9.41015 16.25 13 16.25Z"
          stroke={color}
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill={isFilled ? color : "none"}
        />
        <Path
          d="M3.25 21.9375C5.21727 18.5382 8.79023 16.25 13 16.25C17.2098 16.25 20.7827 18.5382 22.75 21.9375"
          stroke={color}
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_2034_10409">
          <Rect width={26} height={26} fill="white" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default React.memo(UserIcon);
