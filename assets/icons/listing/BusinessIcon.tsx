import { SvgIconProps } from '@/types/assets'
import React from 'react'
import Svg, { G, Path } from 'react-native-svg'

const BusinessIcon: React.FC<SvgIconProps> = ({ color = 'black', size, width, height }) => {
  const w = size || width || 18
  const h = size || height || 18
  return (
    <Svg width={w} height={h} viewBox='0 0 18 18' fill='none'>
      <G >
        <Path d='M3 4.5V3H15V4.5H3ZM3 15V10.5H2.25V9L3 5.25H15L15.75 9V10.5H15V15H13.5V10.5H10.5V15H3ZM4.5 13.5H9V10.5H4.5V13.5ZM3.7875 9H14.2125L13.7625 6.75H4.2375L3.7875 9Z' fill={color} />
      </G>
    </Svg>
  )
}

export default React.memo(BusinessIcon)
