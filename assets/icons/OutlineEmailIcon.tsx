import { SvgIconProps } from "@/types/assets";
import React from "react";
import Svg, { Path } from "react-native-svg";

const OutlineEmailIcon: React.FC<SvgIconProps> = ({
  color,
  size,
  width,
  height,
}) => {
  return (
    <Svg
      width={size || width || 24}
      height={size || height || 24}
      viewBox="0 0 24 24"
      fill="none"
    >
      <Path
        d="M22 6C22 4.9 21.1 4 20 4H4C2.9 4 2 4.9 2 6V18C2 19.1 2.9 20 4 20H20C21.1 20 22 19.1 22 18V6ZM20 6L12 11L4 6H20ZM20 18H4V8L12 13L20 8V18Z"
        fill="#8F8F8F"
      />
    </Svg>
  );
};

export default React.memo(OutlineEmailIcon);
