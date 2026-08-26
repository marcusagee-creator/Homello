import { SvgIconProps } from '@/types/assets'
import React from 'react'
import Svg, { G, Path } from 'react-native-svg'

const BuildingIcon: React.FC<SvgIconProps> = ({ color = 'black', size, width, height }) => {
  const w = size || width || 18
  const h = size || height || 18
  return (
    <Svg width={w} height={h} viewBox='0 0 18 18' fill='none'>
      <G >
        <Path
          d='M1.5 15.75V2.25H9V5.25H16.5V15.75H1.5ZM3 14.25H4.5V12.75H3V14.25ZM3 11.25H4.5V9.75H3V11.25ZM3 8.25H4.5V6.75H3V8.25ZM3 5.25H4.5V3.75H3V5.25ZM6 14.25H7.5V12.75H6V14.25ZM6 11.25H7.5V9.75H6V11.25ZM6 8.25H7.5V6.75H6V8.25ZM6 5.25H7.5V3.75H6V5.25ZM9 14.25H15V6.75H9V8.25H10.5V9.75H9V11.25H10.5V12.75H9V14.25ZM12 9.75V8.25H13.5V9.75H12ZM12 12.75V11.25H13.5V12.75H12Z'
          fill={color}
        />
      </G>
    </Svg>
  )
}

export default React.memo(BuildingIcon)
