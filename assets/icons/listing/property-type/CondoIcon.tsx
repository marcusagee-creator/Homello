import { SvgIconProps } from '@/types/assets'
import React from 'react'
import Svg, { G, Path, Defs, ClipPath, Rect } from 'react-native-svg'

const CondoIcon: React.FC<SvgIconProps> = ({ color, size, width, height }) => {
  return (
    <Svg
      width={size || width || 28}
      height={size || height || 28}
      viewBox='0 0 28 28'
      fill='none'
    >
      <G  clipPath='url(#clip0_1218_14056)'>
        <Path
          d='M14.875 23.6245V3.49947C14.8749 3.34112 14.8318 3.18576 14.7504 3.04995C14.6689 2.91415 14.5522 2.80299 14.4125 2.72834C14.2729 2.65368 14.1156 2.61833 13.9574 2.62604C13.7992 2.63375 13.6461 2.68424 13.5144 2.77213L4.76438 8.6051C4.64436 8.68517 4.546 8.79368 4.47807 8.92096C4.41013 9.04825 4.37473 9.19035 4.375 9.33463V23.6245'
          stroke={color || 'black'}
          strokeWidth={1.7}
          strokeLinecap='round'
          strokeLinejoin='round'
        />
        <Path
          d='M14.875 9.625H22.75C22.9821 9.625 23.2046 9.71719 23.3687 9.88128C23.5328 10.0454 23.625 10.2679 23.625 10.5V23.625'
          stroke={color || 'black'}
          strokeWidth={1.7}
          strokeLinecap='round'
          strokeLinejoin='round'
        />
        <Path
          d='M1.75 23.625H26.25'
          stroke={color || 'black'}
          strokeWidth={1.7}
          strokeLinecap='round'
          strokeLinejoin='round'
        />
        <Path
          d='M11.375 12.25V14'
          stroke={color || 'black'}
          strokeWidth={1.7}
          strokeLinecap='round'
          strokeLinejoin='round'
        />
        <Path
          d='M7.875 12.25V14'
          stroke={color || 'black'}
          strokeWidth={1.7}
          strokeLinecap='round'
          strokeLinejoin='round'
        />
        <Path
          d='M7.875 18.375V20.125'
          stroke={color || 'black'}
          strokeWidth={1.7}
          strokeLinecap='round'
          strokeLinejoin='round'
        />
        <Path
          d='M11.375 18.375V20.125'
          stroke={color || 'black'}
          strokeWidth={1.7}
          strokeLinecap='round'
          strokeLinejoin='round'
        />
      </G>
      <Defs>
        <ClipPath id='clip0_1218_14056'>
          <Rect width={28} height={28} fill='white' />
        </ClipPath>
      </Defs>
    </Svg>
  )
}

export default React.memo(CondoIcon)
