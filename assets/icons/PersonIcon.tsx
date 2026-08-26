import React from "react";
import { SvgIconProps } from "@/types/assets";
import Svg, { G, Path } from "react-native-svg";

type Props = SvgIconProps & {
  strokeColor?: string;
  opacity?: number;
};

const PersonIcon: React.FC<Props> = ({
  color = "#A1A5C1",
  strokeColor = "#F5F4F8",
  opacity = 0.5,
  size,
  width,
  height,
}) => {
  const w = width || size || 60;
  const h = height || size || 60;
  return (
    <Svg width={w} height={h} viewBox="0 0 60 60" fill="none">
      <G opacity={opacity}>
        <Path
          d="M30 7.14282C32.2733 7.14282 34.4535 8.04588 36.0609 9.65334C37.6684 11.2608 38.5714 13.441 38.5714 15.7143V21.4285C38.5714 23.7018 37.6684 25.882 36.0609 27.4895C34.4535 29.0969 32.2733 30 30 30C27.7267 30 25.5465 29.0969 23.9391 27.4895C22.3316 25.882 21.4286 23.7018 21.4286 21.4285V15.7143C21.4286 13.441 22.3316 11.2608 23.9391 9.65334C25.5465 8.04588 27.7267 7.14282 30 7.14282V7.14282ZM50 47.1428V45.0628C50 35.9571 39.4686 30 30 30C20.5314 30 10 35.9571 10 45.0628V47.1428C10 47.9006 10.301 48.6273 10.8368 49.1631C11.3727 49.6989 12.0994 50 12.8571 50H47.1429C47.9006 50 48.6273 49.6989 49.1632 49.1631C49.699 48.6273 50 47.9006 50 47.1428Z"
          fill={color}
          stroke={strokeColor}
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
    </Svg>
  );
};

export default React.memo(PersonIcon);
