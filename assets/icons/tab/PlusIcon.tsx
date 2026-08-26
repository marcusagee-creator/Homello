import { SvgIconProps } from '@/types/assets'
import React from 'react'
import Svg, { G, Path, Defs, ClipPath, Rect } from 'react-native-svg'

const PlusIcon: React.FC<SvgIconProps> = ({ color = 'white', size, width, height }) => {
  const w = size || width || 18
  const h = size || height || 18
  return (
    <Svg width={w} height={h} viewBox='0 0 18 18' fill='none'>
      <G clipPath='url(#clip0_2034_10397)'>
        <Path d='M2.8125 9H15.1875' stroke={color} strokeWidth={1.5} strokeLinecap='round' strokeLinejoin='round' />
        <Path d='M9 2.8125V15.1875' stroke={color} strokeWidth={1.5} strokeLinecap='round' strokeLinejoin='round' />
      </G>
      <Defs>
        <ClipPath id='clip0_2034_10397'>
          <Rect width={18} height={18} fill='white' />
        </ClipPath>
      </Defs>
    </Svg>
  )
}

export default React.memo(PlusIcon)

