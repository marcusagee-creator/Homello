import { SvgIconProps } from "@/types/assets";
import React from "react";
import Svg, { G, Path, Defs, ClipPath, Rect } from "react-native-svg";

const GarageIcon: React.FC<SvgIconProps> = ({
  color = "black",
  size,
  width,
  height,
}) => {
  const w = size || width || 20;
  const h = size || height || 20;
  return (
    <Svg width={w} height={h} viewBox="0 0 20 20" fill="none">
      <G  clipPath="url(#clip0_1150_15511)">
        <Path
          d="M1.25 15.625H18.75"
          stroke={color}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M17.5 15.6262V7.70978C17.5002 7.60673 17.4749 7.50522 17.4264 7.41431C17.3779 7.32339 17.3076 7.24588 17.2219 7.18869L10.3469 2.60509C10.2442 2.53657 10.1235 2.5 10 2.5C9.87653 2.5 9.75583 2.53657 9.65313 2.60509L2.77813 7.18869C2.6924 7.24588 2.62215 7.32339 2.57362 7.41431C2.5251 7.50522 2.49981 7.60673 2.5 7.70978V15.6262"
          stroke={color}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M5.625 15.625V10.625H14.375V15.625"
          stroke={color}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M10 10.625V15.625"
          stroke={color}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M5.625 13.125H14.375"
          stroke={color}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_1150_15511">
          <Rect width={20} height={20} fill="white" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default React.memo(GarageIcon);
