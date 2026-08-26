import { SvgIconProps } from "@/types/assets";
import React from "react";
import Svg, { Path } from "react-native-svg";

const PencilIcon: React.FC<SvgIconProps> = ({ color, size, width, height }) => {
  return (
    <Svg
      width={size || width || 12}
      height={size || height || 12}
      viewBox="0 0 12 12"
      fill="none"
    >
      <Path
        d="M6.50999 2.914L8.98499 5.389M6.50999 2.914L7.92499 1.5L10.3995 3.975L8.98499 5.389L6.50999 2.914ZM6.50999 2.914L1.70699 7.7175C1.61321 7.81125 1.56051 7.9384 1.56049 8.071V10.339H3.82849C3.96108 10.339 4.08824 10.2863 4.18199 10.1925L8.98499 5.389L6.50999 2.914Z"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

export default React.memo(PencilIcon);
