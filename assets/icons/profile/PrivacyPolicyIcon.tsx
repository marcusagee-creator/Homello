import { SvgIconProps } from "@/types/assets";
import React from "react";
import Svg, { Path } from "react-native-svg";

const PrivacyPolicyIcon: React.FC<SvgIconProps> = ({
  color,
  size,
  width,
  height,
}) => {
  return (
    <Svg
      width={size || width || 18}
      height={size || height || 18}
      viewBox="0 0 24 24"
      fill="none"
    >
      <Path
        d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5C21.27 7.61 17 4.5 12 4.5ZM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5Zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3Z"
        fill={color || "#0039FF"}
      />
    </Svg>
  );
};

export default React.memo(PrivacyPolicyIcon);
