import React from "react";
import Svg, {
  G,
  Path,
  Defs,
  ClipPath,
  Rect,
  RadialGradient,
  Stop,
} from "react-native-svg";

const InstagramIcon = ({ size = 16, color }: { size?: number; color?: string }) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <G clipPath="url(#clip0_2260_15256)">
        <Path
          d="M12.25 0H3.75C1.67893 0 0 1.67893 0 3.75V12.25C0 14.3211 1.67893 16 3.75 16H12.25C14.3211 16 16 14.3211 16 12.25V3.75C16 1.67893 14.3211 0 12.25 0Z"
          fill={color || "url(#paint0_radial_2260_15256)"}
        />
        <Path
          d="M12.25 0H3.75C1.67893 0 0 1.67893 0 3.75V12.25C0 14.3211 1.67893 16 3.75 16H12.25C14.3211 16 16 14.3211 16 12.25V3.75C16 1.67893 14.3211 0 12.25 0Z"
          fill={color ? "none" : "url(#paint1_radial_2260_15256)"}
        />
        <Path
          d="M11 2H5C3.34315 2 2 3.34315 2 5V11C2 12.6569 3.34315 14 5 14H11C12.6569 14 14 12.6569 14 11V5C14 3.34315 12.6569 2 11 2ZM12.5 11C12.5 11.8284 11.8284 12.5 11 12.5H5C4.17157 12.5 3.5 11.8284 3.5 11V5C3.5 4.17157 4.17157 3.5 5 3.5H11C11.8284 3.5 12.5 4.17157 12.5 5V11ZM8 4.88636C6.28045 4.88636 4.88636 6.28045 4.88636 8C4.88636 9.71955 6.28045 11.1136 8 11.1136C9.71955 11.1136 11.1136 9.71955 11.1136 8C11.1136 6.28045 9.71955 4.88636 8 4.88636ZM8 10.1136C6.83267 10.1136 5.88636 9.16729 5.88636 8C5.88636 6.83271 6.83267 5.88636 8 5.88636C9.16733 5.88636 10.1136 6.83271 10.1136 8C10.1136 9.16729 9.16733 10.1136 8 10.1136ZM11.4411 3.55891C11.0006 3.55891 10.642 3.91748 10.642 4.35798C10.642 4.79848 11.0006 5.15705 11.4411 5.15705C11.8816 5.15705 12.2401 4.79848 12.2401 4.35798C12.2401 3.91748 11.8816 3.55891 11.4411 3.55891Z"
          fill="white"
        />
      </G>
      <Defs>
        <RadialGradient
          id="paint0_radial_2260_15256"
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(4.25 17.2323) rotate(-90) scale(15.8572 14.7484)"
        >
          <Stop stopColor="#FFDD55" />
          <Stop offset="0.1" stopColor="#FFDD55" />
          <Stop offset="0.5" stopColor="#FF543E" />
          <Stop offset="1" stopColor="#C837AB" />
        </RadialGradient>
        <RadialGradient
          id="paint1_radial_2260_15256"
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(-2.68005 1.1526) rotate(78.68) scale(7.08825 29.218)"
        >
          <Stop stopColor="#3771C8" />
          <Stop offset="0.128" stopColor="#3771C8" />
          <Stop offset="1" stopColor="#6600FF" stopOpacity="0" />
        </RadialGradient>
        <ClipPath id="clip0_2260_15256">
          <Rect width="16" height="16" fill="white" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default InstagramIcon;
