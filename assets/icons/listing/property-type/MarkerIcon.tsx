import { SvgIconProps } from '@/types/assets'
import React from 'react'
import Svg, { G, Path, Defs, ClipPath, Rect } from 'react-native-svg'

const MarkerIcon: React.FC<SvgIconProps> = ({ color, size, width, height }) => {
  return (
    <Svg
      width={size || width || 28}
      height={size || height || 28}
      viewBox='0 0 28 28'
      fill='none'
    >
      <G  clipPath='url(#clip0_1218_14108)'>
        <Path
          d='M14 10.5C15.933 10.5 17.5 8.933 17.5 7C17.5 5.067 15.933 3.5 14 3.5C12.067 3.5 10.5 5.067 10.5 7C10.5 8.933 12.067 10.5 14 10.5Z'
          stroke={color || 'black'}
          strokeWidth={1.7}
          strokeLinecap='round'
          strokeLinejoin='round'
        />
        <Path
          d='M14 10.5V19.25'
          stroke={color || 'black'}
          strokeWidth={1.7}
          strokeLinecap='round'
          strokeLinejoin='round'
        />
        <Path
          d='M18.375 15.2108C22.4853 15.867 25.375 17.43 25.375 19.25C25.375 21.6661 20.2825 23.625 14 23.625C7.7175 23.625 2.625 21.6661 2.625 19.25C2.625 17.43 5.51469 15.8692 9.625 15.2108'
          stroke={color || 'black'}
          strokeWidth={1.7}
          strokeLinecap='round'
          strokeLinejoin='round'
        />
      </G>
      <Defs>
        <ClipPath id='clip0_1218_14108'>
          <Rect width={28} height={28} fill='white' />
        </ClipPath>
      </Defs>
    </Svg>
  )
}

export default React.memo(MarkerIcon)
