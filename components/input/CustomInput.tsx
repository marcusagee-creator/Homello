import { FC } from 'react'
import { TextInput, View } from 'react-native'
import CustomText from '@/components/text/CustomText'
import OutlineEmailIcon from '@/assets/icons/OutlineEmailIcon'
import LockIcon from '@/assets/icons/LockIcon'
import AvatarIcon from '@/assets/icons/AvatarIcon'

type TextInputProps = React.ComponentProps<typeof TextInput>

interface CustomInputProps extends TextInputProps {
  type?: 'text' | 'email' | 'password' | 'phone'
  error?: string
  label?: string
  hideIcon?: boolean
  inputContainerClassName?: string
  showStar?: boolean
  rightIcon?: React.ReactNode
}

const CustomInput: FC<CustomInputProps> = ({
  type = 'text',
  className,
  error,
  label,
  hideIcon,
  inputContainerClassName,
  showStar,
  rightIcon,
  ...textInput
}) => {
  const Icon =
    type === 'email' ? OutlineEmailIcon :
    type === 'password' ? LockIcon :
    type === 'text' ? AvatarIcon :
    undefined;
  return (
    <View className={className || ''}>
      {label && (
        <View className="flex-row items-center mb-2">
          <CustomText className='text-black tracking-tight font-semibold' size={14}>
            {label}
          </CustomText>
          {showStar && (
            <CustomText className="text-red-500 ml-1" size={14}>
              *
            </CustomText>
          )}
        </View>
      )}
      <View
        className={`h-[60px] flex-row justify-between rounded-[20px] duration-300 transition-all bg-white ${
          error ? 'border border-red-600' : 'border border-gray-200'
        } ${inputContainerClassName || ''}`}
      >
        <View className=' flex-row items-center  flex-1 gap-2 px-4'>
          {Icon && !hideIcon ? <Icon /> : null}
          <TextInput
            {...textInput}
            className='flex-1 h-[50px] placeholder:text-[#9CA3AF] text-black'
            keyboardType={
              textInput.keyboardType ??
              (type === 'email'
                ? 'email-address'
                : type === 'phone'
                ? 'phone-pad'
                : 'default')
            }
            secureTextEntry={textInput.secureTextEntry ?? type === 'password'}
          />
          {rightIcon && <View className="ml-2">{rightIcon}</View>}
        </View>
      </View>
      {error && <CustomText className='mt-2 text-red-500' size="md">{error}</CustomText>}
    </View>
  )
}

export default CustomInput
