import { SvgIconProps } from '@/types/assets'
import React from 'react'
import Svg, { G, Path, Defs, ClipPath, Rect } from 'react-native-svg'

const ListIcon: React.FC<SvgIconProps> = ({ color = 'white', size, width, height }) => {
  const w = size || width || 20
  const h = size || height || 20
  return (
    <Svg width={w} height={h} viewBox='0 0 20 20' fill='none'>
      <G clipPath='url(#clip0_998_13695)'>
        <Path d='M6.875 5H16.875' stroke={color} strokeWidth={1.5} strokeLinecap='round' strokeLinejoin='round' />
        <Path d='M6.875 10H16.875' stroke={color} strokeWidth={1.5} strokeLinecap='round' strokeLinejoin='round' />
        <Path d='M6.875 15H16.875' stroke={color} strokeWidth={1.5} strokeLinecap='round' strokeLinejoin='round' />
        <Path d='M3.43555 11.0527C4.01696 11.0527 4.48828 10.5814 4.48828 10C4.48828 9.41859 4.01696 8.94727 3.43555 8.94727C2.85414 8.94727 2.38281 9.41859 2.38281 10C2.38281 10.5814 2.85414 11.0527 3.43555 11.0527Z' fill={color} />
        <Path d='M3.43555 6.05273C4.01696 6.05273 4.48828 5.58141 4.48828 5C4.48828 4.41859 4.01696 3.94727 3.43555 3.94727C2.85414 3.94727 2.38281 4.41859 2.38281 5C2.38281 5.58141 2.85414 6.05273 3.43555 6.05273Z' fill={color} />
        <Path d='M3.43555 16.0527C4.01696 16.0527 4.48828 15.5814 4.48828 15C4.48828 14.4186 4.01696 13.9473 3.43555 13.9473C2.85414 13.9473 2.38281 14.4186 2.38281 15C2.38281 15.5814 2.85414 16.0527 3.43555 16.0527Z' fill={color} />
      </G>
      <Defs>
        <ClipPath id='clip0_998_13695'>
          <Rect width={20} height={20} fill='white' />
        </ClipPath>
      </Defs>
    </Svg>
  )
}

export default React.memo(ListIcon)
