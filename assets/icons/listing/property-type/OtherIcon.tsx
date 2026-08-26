import { SvgIconProps } from '@/types/assets'
import React from 'react'
import Svg, { G, Path, Defs, ClipPath, Rect } from 'react-native-svg'

const OtherIcon: React.FC<SvgIconProps> = ({ color, size, width, height }) => {
  return (
    <Svg
      width={size || width || 28}
      height={size || height || 28}
      viewBox='0 0 28 28'
      fill='none'
    >
      <G  clipPath='url(#clip0_1218_14115)'>
        <Path
          d='M11.375 5.25H6.125C5.64175 5.25 5.25 5.64175 5.25 6.125V11.375C5.25 11.8582 5.64175 12.25 6.125 12.25H11.375C11.8582 12.25 12.25 11.8582 12.25 11.375V6.125C12.25 5.64175 11.8582 5.25 11.375 5.25Z'
          stroke={color || 'black'}
          strokeWidth={1.7}
          strokeLinecap='round'
          strokeLinejoin='round'
        />
        <Path
          d='M21.875 5.25H16.625C16.1418 5.25 15.75 5.64175 15.75 6.125V11.375C15.75 11.8582 16.1418 12.25 16.625 12.25H21.875C22.3582 12.25 22.75 11.8582 22.75 11.375V6.125C22.75 5.64175 22.3582 5.25 21.875 5.25Z'
          stroke={color || 'black'}
          strokeWidth={1.7}
          strokeLinecap='round'
          strokeLinejoin='round'
        />
        <Path
          d='M11.375 15.75H6.125C5.64175 15.75 5.25 16.1418 5.25 16.625V21.875C5.25 22.3582 5.64175 22.75 6.125 22.75H11.375C11.8582 22.75 12.25 22.3582 12.25 21.875V16.625C12.25 16.1418 11.8582 15.75 11.375 15.75Z'
          stroke={color || 'black'}
          strokeWidth={1.7}
          strokeLinecap='round'
          strokeLinejoin='round'
        />
        <Path
          d='M21.875 15.75H16.625C16.1418 15.75 15.75 16.1418 15.75 16.625V21.875C15.75 22.3582 16.1418 22.75 16.625 22.75H21.875C22.3582 22.75 22.75 22.3582 22.75 21.875V16.625C22.75 16.1418 22.3582 15.75 21.875 15.75Z'
          stroke={color || 'black'}
          strokeWidth={1.7}
          strokeLinecap='round'
          strokeLinejoin='round'
        />
      </G>
      <Defs>
        <ClipPath id='clip0_1218_14115'>
          <Rect width={28} height={28} fill='white' />
        </ClipPath>
      </Defs>
    </Svg>
  )
}

export default React.memo(OtherIcon)
