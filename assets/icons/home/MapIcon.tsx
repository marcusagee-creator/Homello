import { SvgIconProps } from '@/types/assets'
import React from 'react'
import Svg, { G, Path, Defs, ClipPath, Rect } from 'react-native-svg'

const MapIcon: React.FC<SvgIconProps> = ({ color = 'white', size, width, height }) => {
  const w = size || width || 20
  const h = size || height || 20
  return (
    <Svg width={w} height={h} viewBox='0 0 20 20' fill='none'>
      <G clipPath='url(#clip0_1432_3681)'>
        <Path d='M7.5 14.375V3.125' stroke={color} strokeWidth={1.5} strokeLinecap='round' strokeLinejoin='round' />
        <Path d='M12.5 5.625V16.875' stroke={color} strokeWidth={1.5} strokeLinecap='round' strokeLinejoin='round' />
        <Path d='M7.5 14.375L2.5 15.625V4.375L7.5 3.125L12.5 5.625L17.5 4.375V15.625L12.5 16.875L7.5 14.375Z' stroke={color} strokeWidth={1.5} strokeLinecap='round' strokeLinejoin='round' />
      </G>
      <Defs>
        <ClipPath id='clip0_1432_3681'>
          <Rect width={20} height={20} fill='white' />
        </ClipPath>
      </Defs>
    </Svg>
  )
}

export default React.memo(MapIcon)
