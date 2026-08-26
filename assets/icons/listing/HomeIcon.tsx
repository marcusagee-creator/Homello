import { SvgIconProps } from '@/types/assets'
import React from 'react'
import Svg, { G, Path } from 'react-native-svg'

const HomeIcon: React.FC<SvgIconProps> = ({ color = 'black', size, width, height }) => {
  const w = size || width || 18
  const h = size || height || 18
  return (
    <Svg width={w} height={h} viewBox='0 0 18 18' fill='none'>
      <G >
        <Path d='M4.5 14.25H6.75V9.75H11.25V14.25H13.5V7.5L9 4.125L4.5 7.5V14.25ZM3 15.75V6.75L9 2.25L15 6.75V15.75H9.75V11.25H8.25V15.75H3Z' fill={color} />
      </G>
    </Svg>
  )
}

export default React.memo(HomeIcon)
