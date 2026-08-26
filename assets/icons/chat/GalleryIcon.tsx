import React from "react";
import { SvgIconProps } from "@/types/assets";
import Svg, { G, Path, Defs, ClipPath, Rect } from "react-native-svg";

const GalleryIcon: React.FC<SvgIconProps> = ({
  color = "black",
  size,
  width,
  height,
}) => {
  const w = size || width || 18;
  const h = size || height || 18;
  return (
    <Svg width={w} height={h} viewBox="0 0 18 18" fill="none">
      <G  clipPath="url(#clip0_1137_12060)">
        <Path
          d="M14.625 2.8125H3.375C3.06434 2.8125 2.8125 3.06434 2.8125 3.375V14.625C2.8125 14.9357 3.06434 15.1875 3.375 15.1875H14.625C14.9357 15.1875 15.1875 14.9357 15.1875 14.625V3.375C15.1875 3.06434 14.9357 2.8125 14.625 2.8125Z"
          stroke={color}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M6.75 7.875C7.37132 7.875 7.875 7.37132 7.875 6.75C7.875 6.12868 7.37132 5.625 6.75 5.625C6.12868 5.625 5.625 6.12868 5.625 6.75C5.625 7.37132 6.12868 7.875 6.75 7.875Z"
          stroke={color}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M3.98633 15.1879L11.6961 7.47747C11.7483 7.42517 11.8104 7.38369 11.8787 7.35538C11.9469 7.32707 12.0201 7.3125 12.0941 7.3125C12.168 7.3125 12.2412 7.32707 12.3095 7.35538C12.3778 7.38369 12.4398 7.42517 12.492 7.47747L15.1878 10.174"
          stroke={color}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_1137_12060">
          <Rect width={18} height={18} fill="white" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default React.memo(GalleryIcon);
