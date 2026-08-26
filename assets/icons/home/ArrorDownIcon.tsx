import { SvgIconProps } from '@/types/assets'
import React from 'react'
import Svg, { G, Path, Defs, ClipPath, Rect } from 'react-native-svg'

const ArrorDownIcon: React.FC<SvgIconProps> = ({ color = '#008205', size, width, height }) => {
  const w = size || width || 16
  const h = size || height || 16
  return (
    <Svg width={w} height={h} viewBox='0 0 16 16' fill='none'>
      <G clipPath='url(#clip0_1440_3794)'>
        <Path d='M8 2.5V13.5' stroke={color} strokeWidth={1.5} strokeLinecap='round' strokeLinejoin='round' />
        <Path d='M3.5 9L8 13.5L12.5 9' stroke={color} strokeWidth={1.5} strokeLinecap='round' strokeLinejoin='round' />
      </G>
      <Defs>
        <ClipPath id='clip0_1440_3794'>
          <Rect width={16} height={16} fill='white' />
        </ClipPath>
      </Defs>
    </Svg>
  )
}

export default React.memo(ArrorDownIcon)
