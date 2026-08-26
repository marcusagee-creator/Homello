import { SvgIconProps } from '@/types/assets'
import React from 'react'
import Svg, { G, Path, Defs, ClipPath, Rect } from 'react-native-svg'

const TownhouseIcon: React.FC<SvgIconProps> = ({ color, size, width, height }) => {
  return (
    <Svg
      width={size || width || 28}
      height={size || height || 28}
      viewBox='0 0 28 28'
      fill='none'
    >
      <G  clipPath='url(#clip0_1218_14067)'>
        <Path
          d='M14 15.5313C17.5805 13.939 21.4564 13.1191 25.375 13.125'
          stroke={color || 'black'}
          strokeWidth={1.7}
          strokeLinecap='round'
          strokeLinejoin='round'
        />
        <Path
          d='M18.0352 17.7439C20.4107 16.9998 22.8859 16.6225 25.3753 16.625'
          stroke={color || 'black'}
          strokeWidth={1.7}
          strokeLinecap='round'
          strokeLinejoin='round'
        />
        <Path
          d='M21.5352 20.475C22.8019 20.2417 24.0873 20.1246 25.3753 20.125'
          stroke={color || 'black'}
          strokeWidth={1.7}
          strokeLinecap='round'
          strokeLinejoin='round'
        />
        <Path
          d='M2.625 20.125C6.75664 20.1182 10.7976 21.3362 14.2373 23.625'
          stroke={color || 'black'}
          strokeWidth={1.7}
          strokeLinecap='round'
          strokeLinejoin='round'
        />
        <Path
          d='M2.625 16.625C9.03797 16.6165 15.1969 19.1308 19.7717 23.625'
          stroke={color || 'black'}
          strokeWidth={1.7}
          strokeLinecap='round'
          strokeLinejoin='round'
        />
        <Path
          d='M2.625 13.125C6.82318 13.1209 10.9683 14.0627 14.7526 15.8805'
          stroke={color || 'black'}
          strokeWidth={1.7}
          strokeLinecap='round'
          strokeLinejoin='round'
        />
        <Path
          d='M14.7526 15.8805C18.5368 17.6983 21.8628 20.3453 24.4836 23.625'
          stroke={color || 'black'}
          strokeWidth={1.7}
          strokeLinecap='round'
          strokeLinejoin='round'
        />
        <Path
          d='M8.75 13.7966V8.75L15.75 3.5L22.75 8.75V13.2464'
          stroke={color || 'black'}
          strokeWidth={1.7}
          strokeLinecap='round'
          strokeLinejoin='round'
        />
        <Path
          d='M13.125 15.1605V10.5H18.375V14.0066'
          stroke={color || 'black'}
          strokeWidth={1.7}
          strokeLinecap='round'
          strokeLinejoin='round'
        />
      </G>
      <Defs>
        <ClipPath id='clip0_1218_14067'>
          <Rect width={28} height={28} fill='white' />
        </ClipPath>
      </Defs>
    </Svg>
  )
}

export default React.memo(TownhouseIcon)
