import React from 'react'
import { View, Pressable } from 'react-native'
import CustomText from '@/components/text/CustomText'
import CustomButton from '@/components/button/CustomButton'
import LogoutIcon from '@/assets/icons/profile/LogoutIcon'
import { router } from 'expo-router'
import { useAuthStore } from '@/store/useAuthStore'
import useInsets from '@/hooks/useInsets'

interface GuestAuthRequiredProps {
  children: React.ReactNode
}

export default function GuestAuthRequired ({
  children
}: GuestAuthRequiredProps) {
  const { top } = useInsets()
  const { isAuthenticated, isGuest, logout, logoutGuest } = useAuthStore()

  if (!isAuthenticated && !isGuest) {
    return null // Should redirect via AuthGuard, so this is fallback
  }

  if (isGuest || !isAuthenticated) {
    return (
      <View
        style={{ paddingTop: top }}
        className='flex-1 bg-white px-5 items-center justify-center'
      >
        <CustomText
          size='xl'
          className='text-gray-900 font-bold mb-4 text-center'
        >
          Sign in to continue
        </CustomText>
        <CustomText size={16} className='text-gray-500 text-center mb-8'>
          You need an account to access this feature.
        </CustomText>
        <View className='w-full gap-2 '>
          <CustomButton
            label='Sign In'
            className='w-full m-0'
            onPress={() => router.push('/(auth)/sign-in')}
          />
          <CustomButton
            label='Create Account'
            className='w-full bg-black/5 m-0'
            textClassName='text-black font-semibold '
            onPress={() => router.push('/(auth)/create-account')}
          />
        </View>
        <Pressable
          className='flex-row items-center justify-center gap-2 mt-8'
          onPress={() => {
            if (isGuest) {
              logoutGuest({ redirectUrl: '/(auth)/sign-in' })
            } else {
              logout({ redirect: true })
            }
          }}
        >
          <LogoutIcon size={20} color='#6B7280' />
          <CustomText size={16} className='text-gray-500 text-center'>
            Logout
          </CustomText>
        </Pressable>
      </View>
    )
  }

  return <>{children}</>
}
