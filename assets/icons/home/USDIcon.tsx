import { SvgIconProps } from "@/types/assets";
import React from "react";
import Svg, { G, Path, Defs, ClipPath, Rect } from "react-native-svg";

const USDIcon: React.FC<SvgIconProps> = ({
  color = "black",
  size,
  width,
  height,
}) => {
  const w = size || width || 20;
  const h = size || height || 20;
  return (
    <Svg width={w} height={h} viewBox="0 0 20 20" fill="none">
      <G  clipPath="url(#clip0_1150_15493)">
        <Path
          d="M10 1.875V18.125"
          stroke={color}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M14.375 6.875C14.375 6.46462 14.2942 6.05826 14.1371 5.67911C13.9801 5.29997 13.7499 4.95547 13.4597 4.66529C13.1695 4.37511 12.825 4.14492 12.4459 3.98788C12.0667 3.83083 11.6604 3.75 11.25 3.75H8.75C7.9212 3.75 7.12634 4.07924 6.54029 4.66529C5.95424 5.25134 5.625 6.0462 5.625 6.875C5.625 7.7038 5.95424 8.49866 6.54029 9.08471C7.12634 9.67076 7.9212 10 8.75 10H11.875C12.7038 10 13.4987 10.3292 14.0847 10.9153C14.6708 11.5013 15 12.2962 15 13.125C15 13.9538 14.6708 14.7487 14.0847 15.3347C13.4987 15.9208 12.7038 16.25 11.875 16.25H8.125C7.2962 16.25 6.50134 15.9208 5.91529 15.3347C5.32924 14.7487 5 13.9538 5 13.125"
          stroke={color}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_1150_15493">
          <Rect width={20} height={20} fill="white" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default React.memo(USDIcon);
