import { SvgIconProps } from "@/types/assets";
import React from "react";
import Svg, { G, Path, Defs, ClipPath, Rect } from "react-native-svg";

const RectangleIcon: React.FC<SvgIconProps> = ({
  color = "black",
  size,
  width,
  height,
}) => {
  const w = size || width || 16;
  const h = size || height || 16;
  return (
    <Svg
      width={w}
      height={h}
      viewBox="0 0 11 12"
      fill="none"
    >
      <Path
        d="M7.02253 0.275454C8.35585 -0.502312 10.0303 0.459432 10.0303 2.00301V9.03887C10.0303 10.5824 8.35584 11.5442 7.02253 10.7664L0.991799 7.2485C-0.331211 6.47674 -0.331209 4.56514 0.991802 3.79338L7.02253 0.275454Z"
        fill={color}
      />
    </Svg>
  );
};

export default React.memo(RectangleIcon);
