import { SvgIconProps } from "@/types/assets";
import React from "react";
import Svg, { G, Path, Defs, Rect, ClipPath } from "react-native-svg";

const RoomNumberIcon: React.FC<SvgIconProps> = ({
  color = "black",
  size,
  width,
  height,
}) => {
  const w = size || width || 18;
  const h = size || height || 18;
  return (
    <Svg width={w} height={h} viewBox="0 0 20 20" fill="none">
      <G opacity="0.6" clipPath="url(#clip0_1150_15891)">
        <Path
          d="M2.5 15.625V4.375C2.5 4.20924 2.56585 4.05027 2.68306 3.93306C2.80027 3.81585 2.95924 3.75 3.125 3.75H16.875C17.0408 3.75 17.1997 3.81585 17.3169 3.93306C17.4342 4.05027 17.5 4.20924 17.5 4.375V15.625"
          stroke={color}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M1.25 15.625H18.75"
          stroke={color}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M9.375 15.625V13.125H15V15.625"
          stroke={color}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M5 15.625V6.25H15V10.625"
          stroke={color}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_1150_15891">
          <Rect width="20" height="20" fill="white" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default React.memo(RoomNumberIcon);
