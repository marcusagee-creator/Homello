import { SvgIconProps } from "@/types/assets";
import React from "react";
import Svg, { G, Path, Defs, ClipPath, Rect } from "react-native-svg";

const OutlineRecommendIcon: React.FC<SvgIconProps> = ({
  color = "black",
  size,
  width,
  height,
}) => {
  const w = size || width || 16;
  const h = size || height || 16;
  return (
    <Svg width={size} height={size} viewBox="0 0 19 19" fill="none">
      <Path
        d="M9.50016 1.58334C5.13016 1.58334 1.5835 5.13 1.5835 9.5C1.5835 13.87 5.13016 17.4167 9.50016 17.4167C13.8702 17.4167 17.4168 13.87 17.4168 9.5C17.4168 5.13 13.8702 1.58334 9.50016 1.58334ZM9.50016 15.8333C6.00891 15.8333 3.16683 12.9913 3.16683 9.5C3.16683 6.00875 6.00891 3.16667 9.50016 3.16667C12.9914 3.16667 15.8335 6.00875 15.8335 9.5C15.8335 12.9913 12.9914 15.8333 9.50016 15.8333Z"
        fill={color}
      />
      <Path
        d="M13.4581 7.91667H9.82436L10.2835 5.21709V5.05875C10.2756 4.85292 10.1885 4.655 10.046 4.50459L9.49978 3.95834L5.85811 7.91667C5.64436 8.1225 5.52561 8.4075 5.54144 8.70834V12.6667C5.54144 13.5375 6.25394 14.25 7.12478 14.25H11.4789C11.9223 14.2738 12.3339 14.0204 12.5081 13.6167L14.1706 9.7375C14.2339 9.61875 14.2656 9.47625 14.2498 9.34167V8.70834C14.2498 8.27292 13.8935 7.91667 13.4581 7.91667Z"
        fill={color}
      />
    </Svg>
  );
};

export default React.memo(OutlineRecommendIcon);
