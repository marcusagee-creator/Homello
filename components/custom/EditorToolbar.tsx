import React from 'react'
import { View, TouchableOpacity } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import CustomText from '@/components/text/CustomText'
import useInsets from '@/hooks/useInsets'

type EditorToolbarProps = {
  mode: 'erase' | 'restore' | 'crop'
  onModeChange: (mode: 'erase' | 'restore' | 'crop') => void
  onShowBrushSettings: () => void
  onAutoCrop: () => void
  onExport: () => void
}

const EditorToolbar: React.FC<EditorToolbarProps> = ({
  mode,
  onModeChange,
  onShowBrushSettings,
  onAutoCrop,
  onExport
}) => {
  const { bottom } = useInsets()
  return (
    <View
      style={{ paddingBottom: Math.max(bottom, 12) }}
      className='flex-row items-center justify-between bg-white border-t border-gray-100 px-2 pt-4 gap-3'
    >
      <TouchableOpacity
        className={`flex-1 items-center py-2 rounded-2xl ${
          mode === 'erase' ? 'bg-blue-50' : ''
        }`}
        onPress={() => onModeChange('erase')}
      >
        <Ionicons
          name='remove-circle-outline'
          size={24}
          color={mode === 'erase' ? '#3B82F6' : '#9CA3AF'}
        />
        <CustomText
          className={`mt-1 ${
            mode === 'erase'
              ? 'text-blue-600 font-semibold'
              : 'text-gray-500 font-medium'
          }`}
          size={13}
        >
          Erase
        </CustomText>
      </TouchableOpacity>

      <TouchableOpacity
        className='flex-1 items-center py-2 rounded-2xl '
        onPress={onAutoCrop}
      >
        <Ionicons name='scan-outline' size={24} color='#9CA3AF' />
        <CustomText className='text-gray-500 mt-1 font-medium' size={13}>
          Auto
        </CustomText>
      </TouchableOpacity>

      <TouchableOpacity
        className={`flex-1 items-center py-2 rounded-2xl ${
          mode === 'restore' ? 'bg-blue-50' : ''
        }`}
        onPress={() => onModeChange('restore')}
      >
        <Ionicons
          name='refresh-circle-outline'
          size={24}
          color={mode === 'restore' ? '#3B82F6' : '#9CA3AF'}
        />
        <CustomText
          className={`mt-1 ${
            mode === 'restore'
              ? 'text-blue-600 font-semibold'
              : 'text-gray-500 font-medium'
          }`}
          size={13}
        >
          Restore
        </CustomText>
      </TouchableOpacity>

      <TouchableOpacity
        className={`flex-1 items-center py-2 rounded-2xl ${
          mode === 'crop' ? 'bg-blue-50' : ''
        }`}
        onPress={() => onModeChange('crop')}
      >
        <Ionicons
          name='crop-outline'
          size={24}
          color={mode === 'crop' ? '#3B82F6' : '#9CA3AF'}
        />
        <CustomText
          className={`mt-1 ${
            mode === 'crop'
              ? 'text-blue-600 font-semibold'
              : 'text-gray-500 font-medium'
          }`}
          size={13}
        >
          Crop
        </CustomText>
      </TouchableOpacity>

      <TouchableOpacity
        className='flex-1 items-center py-2 rounded-2xl '
        onPress={onShowBrushSettings}
      >
        <Ionicons name='color-palette-outline' size={24} color='#9CA3AF' />
        <CustomText className='text-gray-500 mt-1 font-medium' size={13}>
          Brush
        </CustomText>
      </TouchableOpacity>

      <TouchableOpacity
        className='flex-1 items-center py-3 bg-blue-500 rounded-2xl shadow-md shadow-blue-200'
        onPress={onExport}
      >
        <Ionicons name='checkmark-done' size={24} color='#FFFFFF' />
        <CustomText className='text-white mt-1 font-semibold' size={13}>
          Export
        </CustomText>
      </TouchableOpacity>
    </View>
  )
}

export default EditorToolbar
