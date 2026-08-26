import { SvgIconProps } from '@/types/assets'
import React from 'react'
import Svg, { G, Path, Defs, ClipPath, Rect } from 'react-native-svg'

const MapPinIcon: React.FC<SvgIconProps> = ({ color = 'black', size, width, height }) => {
  const w = size || width || 22
  const h = size || height || 22
  return (
    <Svg width={w} height={h} viewBox="0 0 22 22" fill="none">
      <G clipPath="url(#clip0_890_9252)">
        <Path d="M4.8125 19.9375H17.1875" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
        <Path d="M11 11.6875C12.5188 11.6875 13.75 10.4563 13.75 8.9375C13.75 7.41872 12.5188 6.1875 11 6.1875C9.48122 6.1875 8.25 7.41872 8.25 8.9375C8.25 10.4563 9.48122 11.6875 11 11.6875Z" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
        <Path d="M17.875 8.9375C17.875 15.125 11 19.9375 11 19.9375C11 19.9375 4.125 15.125 4.125 8.9375C4.125 7.11414 4.84933 5.36545 6.13864 4.07614C7.42795 2.78683 9.17664 2.0625 11 2.0625C12.8234 2.0625 14.572 2.78683 15.8614 4.07614C17.1507 5.36545 17.875 7.11414 17.875 8.9375Z" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
      </G>
      <Defs>
        <ClipPath id="clip0_890_9252">
          <Rect width={22} height={22} fill="white" />
        </ClipPath>
      </Defs>
    </Svg>
  )
}

export default React.memo(MapPinIcon)
