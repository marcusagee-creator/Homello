import { SvgIconProps } from "@/types/assets";
import React from "react";
import Svg, { G, Path, Defs, ClipPath, Rect } from "react-native-svg";

const ChatIcon: React.FC<SvgIconProps> = ({
  color = "black",
  size,
  width,
  height,
  fill,
}) => {
  const w = size || width || 26;
  const h = size || height || 26;
  const isFilled = !!fill && fill !== "none";
  const filledStroke = "#757575";

  return (
    <Svg width={w} height={h} viewBox="0 0 26 26" fill="none">
      <G clipPath="url(#clip0_2034_10402)">
        <Path
          d="M13 13.4062C13.6731 13.4062 14.2188 12.8606 14.2188 12.1875C14.2188 11.5144 13.6731 10.9688 13 10.9688C12.3269 10.9688 11.7812 11.5144 11.7812 12.1875C11.7812 12.8606 12.3269 13.4062 13 13.4062Z"
          fill={isFilled ? (fill as string) : color}
        />
        <Path
          d="M8.53125 13.4062C9.20435 13.4062 9.75 12.8606 9.75 12.1875C9.75 11.5144 9.20435 10.9688 8.53125 10.9688C7.85815 10.9688 7.3125 11.5144 7.3125 12.1875C7.3125 12.8606 7.85815 13.4062 8.53125 13.4062Z"
          fill={isFilled ? (fill as string) : color}
        />
        <Path
          d="M17.4688 13.4062C18.1418 13.4062 18.6875 12.8606 18.6875 12.1875C18.6875 11.5144 18.1418 10.9688 17.4688 10.9688C16.7957 10.9688 16.25 11.5144 16.25 12.1875C16.25 12.8606 16.7957 13.4062 17.4688 13.4062Z"
          fill={isFilled ? (fill as string) : color}
        />
        <Path
          d="M10.6712 19.5L12.2962 22.3438C12.3672 22.4683 12.4699 22.5719 12.5939 22.6439C12.7178 22.7159 12.8587 22.7539 13.002 22.7539C13.1454 22.7539 13.2862 22.7159 13.4102 22.6439C13.5342 22.5719 13.6369 22.4683 13.7079 22.3438L15.3329 19.5H21.9375C22.153 19.5 22.3597 19.4144 22.512 19.262C22.6644 19.1097 22.75 18.903 22.75 18.6875V5.6875C22.75 5.47201 22.6644 5.26535 22.512 5.11298C22.3597 4.9606 22.153 4.875 21.9375 4.875H4.0625C3.84701 4.875 3.64035 4.9606 3.48798 5.11298C3.3356 5.26535 3.25 5.47201 3.25 5.6875V18.6875C3.25 18.903 3.3356 19.1097 3.48798 19.262C3.64035 19.4144 3.84701 19.5 4.0625 19.5H10.6712Z"
          fill={isFilled ? fill : "none"}
          stroke={isFilled ? filledStroke : color}
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
      <Defs>
        <ClipPath id="clip0_2034_10402">
          <Rect width={26} height={26} fill="white" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};

export default React.memo(ChatIcon);
