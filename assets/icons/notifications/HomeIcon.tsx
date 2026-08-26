import React from "react";
import { SvgIconProps } from "@/types/assets";
import Svg, { G, Path, Defs, ClipPath, Rect } from "react-native-svg";

type Props = SvgIconProps & {
  opacity?: number;
};

const HomeIcon: React.FC<Props> = ({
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
      <G opacity={opacity} clipPath="url(#clip0_home_icon)">
        <Path
          d="M7.3125 15.1879V10.6879H10.6875V15.1879H15.1875V8.43794C15.1876 8.36405 15.1731 8.29087 15.1448 8.22259C15.1166 8.1543 15.0752 8.09225 15.023 8.03997L9.39797 2.41497C9.34573 2.36267 9.28369 2.32119 9.2154 2.29288C9.14712 2.26457 9.07392 2.25 9 2.25C8.92608 2.25 8.85288 2.26457 8.7846 2.29288C8.71631 2.32119 8.65427 2.36267 8.60203 2.41497L2.97703 8.03997C2.92481 8.09225 2.8834 8.1543 2.85517 8.22259C2.82694 8.29087 2.81244 8.36405 2.8125 8.43794V15.1879H7.3125Z"
          stroke={color}
          strokeWidth={1.3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_home_icon">
          <Rect width={18} height={18} fill="white" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default React.memo(HomeIcon);
