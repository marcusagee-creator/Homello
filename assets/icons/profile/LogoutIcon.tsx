import { SvgIconProps } from "@/types/assets";
import React from "react";
import Svg, { Path } from "react-native-svg";

const LogoutIcon: React.FC<SvgIconProps> = ({ color, size, width, height }) => {
  return (
    <Svg
      width={size || width || 18}
      height={size || height || 18}
      viewBox="0 0 18 18"
      fill="none"
    >
      <Path
        d="M12.75 5.25L11.6925 6.3075L13.6275 8.25H6V9.75H13.6275L11.6925 11.685L12.75 12.75L16.5 9M3 3.75H9V2.25H3C2.175 2.25 1.5 2.925 1.5 3.75V14.25C1.5 15.075 2.175 15.75 3 15.75H9V14.25H3V3.75Z"
        fill={color || "#0039FF"}
      />
    </Svg>
  );
};

export default React.memo(LogoutIcon);
