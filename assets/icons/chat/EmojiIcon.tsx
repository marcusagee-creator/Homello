import React from "react";
import { SvgIconProps } from "@/types/assets";
import Svg, { G, Path, Defs, ClipPath, Rect } from "react-native-svg";

const EmojiIcon: React.FC<SvgIconProps> = ({
  color = "black",
  size,
  width,
  height,
}) => {
  const w = size || width || 18;
  const h = size || height || 18;
  return (
    <Svg width={w} height={h} viewBox="0 0 18 18" fill="none">
      <G  clipPath="url(#clip0_1137_12631)">
        <Path
          d="M9 15.75C12.7279 15.75 15.75 12.7279 15.75 9C15.75 5.27208 12.7279 2.25 9 2.25C5.27208 2.25 2.25 5.27208 2.25 9C2.25 12.7279 5.27208 15.75 9 15.75Z"
          stroke={color}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M6.46875 8.4375C6.93474 8.4375 7.3125 8.05974 7.3125 7.59375C7.3125 7.12776 6.93474 6.75 6.46875 6.75C6.00276 6.75 5.625 7.12776 5.625 7.59375C5.625 8.05974 6.00276 8.4375 6.46875 8.4375Z"
          fill={color}
        />
        <Path
          d="M11.5312 8.4375C11.9972 8.4375 12.375 8.05974 12.375 7.59375C12.375 7.12776 11.9972 6.75 11.5312 6.75C11.0653 6.75 10.6875 7.12776 10.6875 7.59375C10.6875 8.05974 11.0653 8.4375 11.5312 8.4375Z"
          fill={color}
        />
        <Path
          d="M11.8125 10.6875C11.2289 11.6965 10.2495 12.375 9 12.375C7.75055 12.375 6.77109 11.6965 6.1875 10.6875"
          stroke={color}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_1137_12631">
          <Rect width={18} height={18} fill="white" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default React.memo(EmojiIcon);
