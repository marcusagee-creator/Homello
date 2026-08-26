import { TouchableOpacity } from 'react-native'
import LogoIcon from '@/assets/icons/logo/LogoIcon'

type Props = {
  buttonStyle?: any
  iconColor?: string
  onPress: () => void
}

const TabBarPlusMenuButton = ({
  buttonStyle,
  iconColor = '#FFFFFF',
  onPress,
}: Props) => {
  return (
    <TouchableOpacity
      accessibilityRole='button'
      accessibilityLabel='Home'
      onPress={onPress}
      style={buttonStyle}
      activeOpacity={0.9}
    >
      <LogoIcon color={iconColor} size={18} />
    </TouchableOpacity>
  )
}

export default TabBarPlusMenuButton
