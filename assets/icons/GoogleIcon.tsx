import { SvgIconProps } from "@/types/assets";
import React from "react";
import Svg, { Path } from "react-native-svg";

const GoogleIcon: React.FC<SvgIconProps> = ({ color, size, width, height }) => {
  return (
    <Svg
      width={size || width || 22}
      height={size || height || 22}
      viewBox="0 0 22 22"
      fill="none"
    >
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M21.56 11.25C21.56 10.47 21.49 9.72 21.36 9H11V13.255H16.92C16.665 14.63 15.89 15.795 14.725 16.575V19.335H18.28C20.36 17.42 21.56 14.6 21.56 11.25Z"
        fill="#4285F4"
      />
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M11.0019 21.9998C13.9719 21.9998 16.4619 21.0148 18.2819 19.3348L14.7269 16.5748C13.7419 17.2348 12.4819 17.6248 11.0019 17.6248C8.13688 17.6248 5.71187 15.6898 4.84687 13.0898H1.17188V15.9398C2.98188 19.5348 6.70188 21.9998 11.0019 21.9998Z"
        fill="#34A853"
      />
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M4.845 13.0896C4.625 12.4296 4.5 11.7246 4.5 10.9996C4.5 10.2746 4.625 9.56957 4.845 8.90957V6.05957H1.17C0.425 7.54457 0 9.22457 0 10.9996C0 12.7746 0.425 14.4546 1.17 15.9396L4.845 13.0896Z"
        fill="#FBBC05"
      />
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M11.0019 4.375C12.6169 4.375 14.0669 4.93 15.2069 6.02L18.3619 2.865C16.4569 1.09 13.9669 0 11.0019 0C6.70187 0 2.98187 2.465 1.17188 6.06L4.84687 8.91C5.71187 6.31 8.13687 4.375 11.0019 4.375Z"
        fill="#EA4335"
      />
    </Svg>
  );
};

export default React.memo(GoogleIcon);
