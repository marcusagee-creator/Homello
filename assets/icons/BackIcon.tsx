import { SvgIconProps } from '@/types/assets'
import React from 'react'
import Svg, { G, Path, Defs, ClipPath, Rect } from 'react-native-svg'

const BackIcon: React.FC<SvgIconProps> = ({ color, size, width, height }) => {
  return (
    <Svg
      width={size || width || 20}
      height={size || height || 20}
      viewBox='0 0 20 20'
      fill='none'
    >
      <G clipPath='url(#clip0_890_9520)'>
        <Path
          d='M12.5 16.25L6.25 10L12.5 3.75'
          stroke={color || 'black'}
          strokeWidth={1.5}
          strokeLinecap='round'
          strokeLinejoin='round'
        />
      </G>
      <Defs>
        <ClipPath id='clip0_890_9520'>
          <Rect width={20} height={20} fill='white' />
        </ClipPath>
      </Defs>
    </Svg>
  )
}

export default React.memo(BackIcon)
