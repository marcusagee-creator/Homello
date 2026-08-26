import { SvgIconProps } from "@/types/assets";
import React from "react";
import Svg, { G, Path, Defs, ClipPath, Rect } from "react-native-svg";

const BathOutlineIcon: React.FC<SvgIconProps> = ({
  color = "black",
  size,
  width,
  height,
}) => {
  const w = size || width || 20;
  const h = size || height || 20;
  return (
    <Svg width={w} height={h} viewBox="0 0 20 20" fill="none">
      <G  clipPath="url(#clip0_1150_15402)">
        <Path
          d="M5.625 15V16.875"
          stroke={color}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M14.375 15V16.875"
          stroke={color}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M15.625 7.5H10.625V11.25H15.625V7.5Z"
          stroke={color}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M15.625 8.125H18.75V11.25C18.75 12.2446 18.3549 13.1984 17.6517 13.9017C16.9484 14.6049 15.9946 15 15 15H5C4.00544 15 3.05161 14.6049 2.34835 13.9017C1.64509 13.1984 1.25 12.2446 1.25 11.25V8.125H10.625"
          stroke={color}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M4.375 8.125V4.0625C4.375 3.6481 4.53962 3.25068 4.83265 2.95765C5.12567 2.66462 5.5231 2.5 5.9375 2.5C6.30139 2.49915 6.65466 2.6226 6.93881 2.84993C7.22297 3.07725 7.42096 3.3948 7.5 3.75"
          stroke={color}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_1150_15402">
          <Rect width={20} height={20} fill="white" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default React.memo(BathOutlineIcon);
