import { SvgIconProps } from '@/types/assets'
import React from 'react'
import Svg, { G, Path, Defs, ClipPath, Rect } from 'react-native-svg'

const SearchIcon: React.FC<SvgIconProps> = ({ color = 'black', size, width, height, fill }) => {
  const w = size || width || 26
  const h = size || height || 26
  return (
    <Svg width={w} height={h} viewBox='0 0 26 26' fill={fill || 'none'}>
      <G clipPath='url(#clip0_2034_10391)'>
        <Path d='M11.375 19.5C15.8623 19.5 19.5 15.8623 19.5 11.375C19.5 6.88769 15.8623 3.25 11.375 3.25C6.88769 3.25 3.25 6.88769 3.25 11.375C3.25 15.8623 6.88769 19.5 11.375 19.5Z' stroke={color} strokeWidth={1.8} strokeLinecap='round' strokeLinejoin='round' />
        <Path d='M17.1172 17.1191L22.7468 22.7487' stroke={color} strokeWidth={1.8} strokeLinecap='round' strokeLinejoin='round' />
      </G>
      <Defs>
        <ClipPath id='clip0_2034_10391'>
          <Rect width={26} height={26} fill='white' />
        </ClipPath>
      </Defs>
    </Svg>
  )
}

export default React.memo(SearchIcon)

