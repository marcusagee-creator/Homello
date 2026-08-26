import { SvgIconProps } from '@/types/assets'
import React from 'react'
import Svg, { G, Path, Defs, ClipPath, Rect } from 'react-native-svg'

const AvatarIcon: React.FC<SvgIconProps> = ({ color, size, width, height }) => {
  return (
    <Svg
      width={size || width || 24}
      height={size || height || 24}
      viewBox='0 0 24 24'
      fill='none'
    >
      <G  clipPath='url(#clip0_890_9423)'>
        <Path d='M12 15C15.3137 15 18 12.3137 18 9C18 5.68629 15.3137 3 12 3C8.68629 3 6 5.68629 6 9C6 12.3137 8.68629 15 12 15Z' stroke='black' strokeWidth={1.5} strokeLinecap='round' strokeLinejoin='round' />
        <Path d='M3 20.25C4.81594 17.1122 8.11406 15 12 15C15.8859 15 19.1841 17.1122 21 20.25' stroke='black' strokeWidth={1.5} strokeLinecap='round' strokeLinejoin='round' />
      </G>
      <Defs>
        <ClipPath id='clip0_890_9423'>
          <Rect width={24} height={24} fill='white' />
        </ClipPath>
      </Defs>
    </Svg>
  )
}

export default React.memo(AvatarIcon)
