import { SvgIconProps } from "@/types/assets";
import React from "react";
import Svg, { G, Path, Defs, Rect, ClipPath } from "react-native-svg";

const ParkingIcon: React.FC<SvgIconProps> = ({
  color = "black",
  size,
  width,
  height,
}) => {
  const w = size || width || 20;
  const h = size || height || 20;
  return (
    <Svg width={w} height={h} viewBox="0 0 20 20" fill="none">
      <G opacity="0.6" clipPath="url(#clip0_1150_16340)">
        <Path
          d="M10 17.5C14.1421 17.5 17.5 14.1421 17.5 10C17.5 5.85786 14.1421 2.5 10 2.5C5.85786 2.5 2.5 5.85786 2.5 10C2.5 14.1421 5.85786 17.5 10 17.5Z"
          stroke={color}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M8.125 11.25H10.625C11.2052 11.25 11.7616 11.0195 12.1718 10.6093C12.582 10.1991 12.8125 9.64266 12.8125 9.0625C12.8125 8.48234 12.582 7.92594 12.1718 7.5157C11.7616 7.10547 11.2052 6.875 10.625 6.875H8.125V13.125"
          stroke={color}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_1150_16340">
          <Rect width="20" height="20" fill="white" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default React.memo(ParkingIcon);
