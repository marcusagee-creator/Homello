import React from "react";
import { SvgIconProps } from "@/types/assets";
import Svg, { G, Path, Defs, ClipPath, Rect } from "react-native-svg";

type Props = SvgIconProps & {
  opacity?: number;
};

const FileIcon: React.FC<Props> = ({
  color = "black",
  opacity = 0.6,
  size,
  width,
  height,
}) => {
  const w = size || width || 18;
  const h = size || height || 18;
  return (
    <Svg width={w} height={h} viewBox="0 0 18 18" fill="none">
      <G opacity={opacity} clipPath="url(#clip0_file_icon)">
        <Path
          d="M14.0625 15.75H3.9375C3.78832 15.75 3.64524 15.6907 3.53975 15.5852C3.43426 15.4798 3.375 15.3367 3.375 15.1875V2.8125C3.375 2.66332 3.43426 2.52024 3.53975 2.41475C3.64524 2.30926 3.78832 2.25 3.9375 2.25H10.6875L14.625 6.1875V15.1875C14.625 15.3367 14.5657 15.4798 14.4602 15.5852C14.3548 15.6907 14.2117 15.75 14.0625 15.75Z"
          stroke={color}
          strokeWidth={1.3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M10.6875 2.25V6.1875H14.625"
          stroke={color}
          strokeWidth={1.3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_file_icon">
          <Rect width={18} height={18} fill="white" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default React.memo(FileIcon);
