import { SvgIconProps } from "@/types/assets";
import React from "react";
import Svg, { Path } from "react-native-svg";

const EmailIcon: React.FC<SvgIconProps> = ({ color, size, width, height }) => {
  return (
    <Svg
      width={size || width || 16}
      height={size || height || 16}
      viewBox="0 0 16 16"
      fill="none"
    >
      <Path
        d="M1.57129 5.14267L6.22462 8.24533C6.86662 8.67267 7.18729 8.88667 7.53396 8.97C7.84062 9.04333 8.15996 9.04333 8.46596 8.97C8.81262 8.88667 9.13329 8.67267 9.77529 8.24533L14.4286 5.14267M4.77129 13H11.2286C12.3486 13 12.9086 13 13.3366 12.782C13.7127 12.5901 14.0184 12.2842 14.21 11.908C14.4286 11.48 14.4286 10.92 14.4286 9.8V6.2C14.4286 5.08 14.4286 4.52 14.2106 4.092C14.0189 3.71569 13.7129 3.40974 13.3366 3.218C12.9086 3 12.3486 3 11.2286 3H4.77129C3.65129 3 3.09129 3 2.66329 3.218C2.28723 3.40986 1.98153 3.71579 1.78996 4.092C1.57129 4.52 1.57129 5.08 1.57129 6.2V9.8C1.57129 10.92 1.57129 11.48 1.78929 11.908C1.98103 12.2843 2.28698 12.5903 2.66329 12.782C3.09129 13 3.65129 13 4.77129 13Z"
        stroke={color || "#757575"}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

export default React.memo(EmailIcon);
