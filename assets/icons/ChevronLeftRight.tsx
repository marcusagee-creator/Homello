
import React from "react";
import { SvgIconProps } from "@/types/assets";
import Svg, { Path, ClipPath, Rect, G, Defs } from "react-native-svg";

const ChevronLeftRight: React.FC<SvgIconProps> = ({
  color = "black",
  size = 14,
  width,
  height,
}) => {

  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 14 14"
      fill="none"

    >
      <G clip-path="url(#clip0_1218_13968)">
        <Path
          d="M9.625 9.625L12.25 7L9.625 4.375"
          stroke="black"
          stroke-width="1.2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <Path
          d="M4.375 9.625L1.75 7L4.375 4.375"
          stroke="black"
          stroke-width="1.2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_1218_13968">
          <Rect
            width={size}
            height={size}
            fill="white"
            transform="matrix(0 -1 1 0 0 14)"
          />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default React.memo(ChevronLeftRight);
