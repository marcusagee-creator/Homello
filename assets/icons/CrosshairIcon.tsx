import { SvgIconProps } from '@/types/assets'
import React from 'react'
import Svg, { G, Path, Defs, ClipPath, Rect } from 'react-native-svg'

const CrosshairIcon: React.FC<SvgIconProps> = ({ color = 'white', size, width, height }) => {
  const w = size || width || 18
  const h = size || height || 18
  return (
    <Svg width={w} height={h} viewBox="0 0 18 18" fill="none">
      <G clipPath="url(#clip0_890_9214)">
        <Path d="M9 16.875V14.625" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
        <Path d="M9 14.625C12.1066 14.625 14.625 12.1066 14.625 9C14.625 5.8934 12.1066 3.375 9 3.375C5.8934 3.375 3.375 5.8934 3.375 9C3.375 12.1066 5.8934 14.625 9 14.625Z" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
        <Path d="M9 1.125V3.375" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
        <Path d="M1.125 9H3.375" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
        <Path d="M16.875 9H14.625" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
        <Path d="M9 11.25C10.2426 11.25 11.25 10.2426 11.25 9C11.25 7.75736 10.2426 6.75 9 6.75C7.75736 6.75 6.75 7.75736 6.75 9C6.75 10.2426 7.75736 11.25 9 11.25Z" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
      </G>
      <Defs>
        <ClipPath id="clip0_890_9214">
          <Rect width={18} height={18} fill="white" />
        </ClipPath>
      </Defs>
    </Svg>
  )
}

export default React.memo(CrosshairIcon)
