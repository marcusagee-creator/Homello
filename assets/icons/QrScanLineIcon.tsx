import { SvgIconProps } from '@/types/assets'
import React from 'react'
import Svg, { Path } from 'react-native-svg'

const QrScanLineIcon: React.FC<SvgIconProps> = ({ color = '#0094FF', size, width, height }) => {
    const w = size || width || 21
    const h = size || height || 21
    return (
        <Svg width={w} height={h} viewBox="0 0 21 21" fill="none">
            <Path
                d="M13.125 2.625H18.375V7H16.625V4.375H13.125V2.625ZM7.875 2.625V4.375H4.375V7H2.625V2.625H7.875ZM13.125 18.375V16.625H16.625V14H18.375V18.375H13.125ZM7.875 18.375H2.625V14H4.375V16.625H7.875V18.375ZM2.625 9.625H18.375V11.375H2.625V9.625Z"
                fill={color}
            />
        </Svg>
    )
}

export default React.memo(QrScanLineIcon)
