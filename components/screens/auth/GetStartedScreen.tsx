import { Pressable, View, TouchableOpacity } from 'react-native'
import * as WebBrowser from 'expo-web-browser'
import CustomButton from '@/components/button/CustomButton'
import CustomText from '@/components/text/CustomText'
import { Image } from 'expo-image'
import { LinearGradient } from 'expo-linear-gradient'
import { router } from 'expo-router'
import useScreenSize from '@/hooks/useScreenSize'
import GoogleButton from '@/components/custom/GoogleButton'
import AppleButton from '@/components/custom/AppleButton'
import { StatusBar } from 'expo-status-bar'
import { useAuthStore } from '@/store/useAuthStore'
import { APP_AUTH_DEFAULT_PATH } from '@/utils/config'

const GetStartedScreen = () => {
  const { hp } = useScreenSize()
  const { setGuest } = useAuthStore()
  const disclaimerFontSize = Math.min(14, Math.max(12, Math.round(hp(1.55))))
  const disclaimerLineHeight = Math.round(disclaimerFontSize * 1.85)
  const authButtonHeight = Math.min(60, Math.max(48, Math.round(hp(6.8))))

  const handleContinueAsGuest = () => {
    setGuest()
    router.replace(APP_AUTH_DEFAULT_PATH)
  }

  return (
    <View className='flex-1 bg-white'>
      <StatusBar style='dark' />

      <View className='relative'>
        <Image
          source={require('../../../assets/images/image-51.png')}
          style={{ width: '100%', height: hp(47) }}
          contentFit='cover'
        />
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.7)']}
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: hp(16)
          }}
        />
        <View className='absolute bottom-10 left-5 right-5'>
          <CustomText size={32} color='#FFFFFF' className=' tracking-tighter '>
            Welcome to
          </CustomText>
          <CustomText
            size={32}
            className=' font-semibold tracking-tighter '
            color='#FFFFFF'
          >
            Homello
          </CustomText>
          <CustomText
            size={16}
            color='#FFFFFF'
            className='opacity-80 pr-10 mt-2 tracking-tighter'
          >
            Your smarter way to manage property.
          </CustomText>
        </View>
      </View>

      <View className='flex-1 bg-white px-5' style={{ paddingTop: hp(4) }}>
        <View className='flex-row gap-3'>
          <View className='flex-1'>
            <CustomButton
              label='Sign in'
              height={authButtonHeight}
              className=' items-center justify-center mb-0'
              onPress={() => router.push('/(auth)/sign-in')}
            />
          </View>
          <View className='flex-1'>
            <CustomButton
              label='Sign up'
              height={authButtonHeight}
              className='items-center justify-center bg-black/5 mb-0'
              textClassName='text-black font-semibold'
              onPress={() => router.navigate('/(auth)/create-account')}
            />
          </View>
        </View>

        <View
          className='flex-row items-center max-w-[80%] mx-auto'
          style={{ marginVertical: hp(2.2) }}
        >
          <LinearGradient
            colors={['#D1D1D1', 'rgba(0,0,0,0)']}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={{ flex: 1, height: 1 }}
          />
          <CustomText className='px-3 text-[#61646B] tracking-tight' size={16}>
            Or Continue
          </CustomText>
          <LinearGradient
            colors={['rgba(0,0,0,0)', '#D1D1D1']}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={{ flex: 1, height: 1 }}
          />
        </View>

        <View className='gap-3'>
          <GoogleButton />
          <AppleButton />
          <TouchableOpacity
            className='items-center mt-6'
            onPress={handleContinueAsGuest}
          >
            <CustomText
              className='text-[#0047FF] tracking-tight'
              size={14}
              style={{ textDecorationLine: 'underline' }}
            >
              Continue as Guest
            </CustomText>
          </TouchableOpacity>
        </View>

        <View className='items-center px-5' style={{ marginTop: hp(2.2) }}>
          <View className='flex-row flex-wrap justify-center items-center'>
            <CustomText
              size={disclaimerFontSize}
              className='text-black/60 text-center tracking-tight'
              style={{ lineHeight: disclaimerLineHeight }}
            >
              By continuing you agree to our
            </CustomText>
            <Pressable
              onPress={() =>
                WebBrowser.openBrowserAsync(
                  'https://homello.org/privacy-policy'
                ).catch(err => console.log("Couldn't load page", err))
              }
            >
              <CustomText
                size={disclaimerFontSize}
                className='text-black tracking-tight'
                style={{
                  textDecorationLine: 'underline',
                  lineHeight: disclaimerLineHeight
                }}
              >
                {' '}
                Privacy Policy
              </CustomText>
            </Pressable>
            <CustomText
              size={disclaimerFontSize}
              className='text-black/60 text-center tracking-tight'
              style={{ lineHeight: disclaimerLineHeight }}
            >
              {' '}
              and
            </CustomText>
            <Pressable
              onPress={() =>
                WebBrowser.openBrowserAsync(
                  'https://homello.org/terms-of-service'
                ).catch(err => console.log("Couldn't load page", err))
              }
            >
              <CustomText
                size={disclaimerFontSize}
                className='text-black tracking-tight'
                style={{
                  textDecorationLine: 'underline',
                  lineHeight: disclaimerLineHeight
                }}
              >
                {' '}
                Terms and Conditions
              </CustomText>
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  )
}

export default GetStartedScreen
