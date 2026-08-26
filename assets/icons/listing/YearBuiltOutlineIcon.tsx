import { SvgIconProps } from "@/types/assets";
import React from "react";
import Svg, { G, Path, Defs, ClipPath, Rect } from "react-native-svg";

const YearBuiltOutlineIcon: React.FC<SvgIconProps> = ({
  color = "black",
  size,
  width,
  height,
}) => {
  const w = size || width || 20;
  const h = size || height || 20;
  return (
    <Svg width={w} height={h} viewBox="0 0 20 20" fill="none">
      <G  clipPath="url(#clip0_1150_15481)">
        <Path
          d="M8.4375 9.0625L10.9375 11.5625"
          stroke={color}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M17.8172 7.80859L14.6875 10.9383"
          stroke={color}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M3.1251 5.00072L4.20088 3.889C4.8393 3.25049 5.59724 2.74399 6.43142 2.39843C7.2656 2.05286 8.15968 1.875 9.0626 1.875C9.96552 1.875 10.8596 2.05286 11.6938 2.39843C12.528 2.74399 13.2859 3.25049 13.9243 3.889L19.1923 9.19291C19.3094 9.31011 19.3752 9.46901 19.3752 9.6347C19.3752 9.80039 19.3094 9.9593 19.1923 10.0765L16.9532 12.3179C16.836 12.435 16.6771 12.5008 16.5114 12.5008C16.3457 12.5008 16.1868 12.435 16.0696 12.3179L13.1251 9.37572L5.18291 17.3179C5.06571 17.435 4.90681 17.5008 4.74112 17.5008C4.57543 17.5008 4.41652 17.435 4.29932 17.3179L2.68291 15.7038C2.56579 15.5866 2.5 15.4277 2.5 15.262C2.5 15.0964 2.56579 14.9374 2.68291 14.8203L10.6251 6.87572L6.23291 2.48353"
          stroke={color}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_1150_15481">
          <Rect width={20} height={20} fill="white" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default React.memo(YearBuiltOutlineIcon);
