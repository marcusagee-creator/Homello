import { SvgIconProps } from '@/types/assets'
import React from 'react'
import Svg, { G, Path, Defs, ClipPath, Rect } from 'react-native-svg'

const HomeIcon: React.FC<SvgIconProps> = ({ color, size, width, height }) => {
  return (
    <Svg
      width={size || width || 28}
      height={size || height || 28}
      viewBox='0 0 28 28'
      fill='none'
    >
      <G  clipPath='url(#clip0_1218_14032)'>
        <Path
          d='M1.75 23.625H26.25'
          stroke={color || 'black'}
          strokeWidth={1.7}
          strokeLinecap='round'
          strokeLinejoin='round'
        />
        <Path
          d='M16.625 23.625V16.625H11.375V23.625'
          stroke={color || 'black'}
          strokeWidth={1.7}
          strokeLinecap='round'
          strokeLinejoin='round'
        />
        <Path
          d='M4.375 12.7617V23.6238'
          stroke={color || 'black'}
          strokeWidth={1.7}
          strokeLinecap='round'
          strokeLinejoin='round'
        />
        <Path
          d='M23.625 23.6238V12.7617'
          stroke={color || 'black'}
          strokeWidth={1.7}
          strokeLinecap='round'
          strokeLinejoin='round'
        />
        <Path
          d='M2.625 14.5137L13.3809 3.75663C13.4622 3.67527 13.5587 3.61073 13.6649 3.5667C13.7712 3.52266 13.885 3.5 14 3.5C14.115 3.5 14.2288 3.52266 14.3351 3.5667C14.4413 3.61073 14.5378 3.67527 14.6191 3.75663L25.375 14.5137'
          stroke={color || 'black'}
          strokeWidth={1.7}
          strokeLinecap='round'
          strokeLinejoin='round'
        />
      </G>
      <Defs>
        <ClipPath id='clip0_1218_14032'>
          <Rect width={28} height={28} fill='white' />
        </ClipPath>
      </Defs>
    </Svg>
  )
}

export default React.memo(HomeIcon)
