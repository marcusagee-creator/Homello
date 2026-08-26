import { FC } from 'react'
import { TextInput, View } from 'react-native'
import CustomText from '@/components/text/CustomText'

type TextInputProps = React.ComponentProps<typeof TextInput>

interface CustomTextAreaProps extends TextInputProps {
  error?: string
  label?: string
  showStar?: boolean
  numberOfLines?: number
  inputContainerClassName?: string
}

const CustomTextArea: FC<CustomTextAreaProps> = ({
  className,
  error,
  label,
  showStar,
  numberOfLines = 4,
  inputContainerClassName,
  ...textInput
}) => {
  return (
    <View className={className || ''}>
      {label && (
        <View className="flex-row items-center mb-2">
          <CustomText className="text-black tracking-tight font-semibold" size={14}>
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
        className={`rounded-[20px] border bg-white p-4 ${
          error ? 'border-red-600' : 'border-gray-200'
        } ${inputContainerClassName || ''}`}
      >
        <TextInput
          {...textInput}
          multiline
          numberOfLines={numberOfLines}
          textAlignVertical="top"
          className="flex-1 text-black placeholder:text-[#9CA3AF]"
        />
      </View>
      {error && (
        <CustomText className="mt-2 text-red-500" size="md">
          {error}
        </CustomText>
      )}
    </View>
  )
}

export default CustomTextArea
