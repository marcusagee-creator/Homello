import { SvgIconProps } from "@/types/assets";
import React from "react";
import Svg, { G, Path, Defs, ClipPath, Rect } from "react-native-svg";

const DoorOutlineIcon: React.FC<SvgIconProps> = ({
  color = "black",
  size,
  width,
  height,
}) => {  
  const w = size || width || 20;
  const h = size || height || 20;
  return (
    <Svg width={w} height={h} viewBox="0 0 20 20" fill="none">
      <G  clipPath="url(#clip0_1150_15501)">
        <Path
          d="M1.875 17.5H18.125"
          stroke={color}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M4.375 17.5V3.125C4.375 2.95924 4.44085 2.80027 4.55806 2.68306C4.67527 2.56585 4.83424 2.5 5 2.5H15C15.1658 2.5 15.3247 2.56585 15.4419 2.68306C15.5592 2.80027 15.625 2.95924 15.625 3.125V17.5"
          stroke={color}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M10.3125 11.25C10.8303 11.25 11.25 10.8303 11.25 10.3125C11.25 9.79473 10.8303 9.375 10.3125 9.375C9.79473 9.375 9.375 9.79473 9.375 10.3125C9.375 10.8303 9.79473 11.25 10.3125 11.25Z"
          fill={color}
        />
        <Path
          d="M13.125 2.5V17.5"
          stroke={color}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_1150_15501">
          <Rect width={20} height={20} fill="white" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default React.memo(DoorOutlineIcon);
