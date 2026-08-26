import { View, TouchableOpacity, Pressable } from 'react-native'
import * as WebBrowser from 'expo-web-browser'
import { Image } from 'expo-image'
import { LinearGradient } from 'expo-linear-gradient'
import CustomText from '@/components/text/CustomText'
import { Href, useRouter } from 'expo-router'
import useScreenSize from '@/hooks/useScreenSize'
import CustomButton from '@/components/button/CustomButton'
import CustomInput from '@/components/input/CustomInput'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import { useMutation } from '@tanstack/react-query'
import client from '@/lib/ApolloClient'
import { signInMutation } from '@/lib/graphql/onboardingMutations'
import AsyncStorage from '@react-native-async-storage/async-storage'
import Toast from 'react-native-toast-message'
import { useAuthStore } from '@/store/useAuthStore'
import CustomKeyBoardView from '@/components/custom/CustomKeyBoardView'
import { StatusBar } from 'expo-status-bar'
import { resolveUserRedirectPath } from '@/utils/route-guard/AuthGuard'
import useInsets from '@/hooks/useInsets'
import { APP_AUTH_DEFAULT_PATH } from '@/utils/config'

const SignInSchema = Yup.object().shape({
  email: Yup.string()
    .email('Invalid email address')
    .required('Email address is required'),
  password: Yup.string().required('Password is required')
})

const SignInScreen = () => {
  const router = useRouter()
  const { hp } = useScreenSize()
  const { top } = useInsets()
  const setAuth = useAuthStore(s => s.setAuth)
  const setGuest = useAuthStore(s => s.setGuest)
  const disclaimerFontSize = Math.min(14, Math.max(12, Math.round(hp(1.55))))
  const disclaimerLineHeight = Math.round(disclaimerFontSize * 1.85)

  const mutation = useMutation({
    mutationFn: async (values: any) => {
      const result: any = await client.mutate({
        mutation: signInMutation,
        variables: {
          input: {
            email: values.email,
            password: values.password
          }
        }
      })

      if (result.errors) {
        throw new Error(result.errors[0].message)
      }

      return result.data
    },
    onSuccess: async (data: any) => {
      if (data?.signIn?.accessToken) {
        setAuth(
          data.signIn.accessToken,
          {
            ...data.signIn.user
          },
          true
        )
        if (data.signIn.refreshToken) {
          await AsyncStorage.setItem('refreshToken', data.signIn.refreshToken)
        }

        // Determine where to navigate
        const target = resolveUserRedirectPath(
          data.signIn.user,
          false,
          false,
          true,
          false,
          true,
          '/(auth)/sign-in'
        )
        if (target) {
          router.replace(target as unknown as Href)
        }
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Login failed. Please try again.'
        })
      }
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'Invalid credentials'
      })
    }
  })

  const { handleChange, handleBlur, handleSubmit, values, errors, touched } =
    useFormik({
      initialValues: {
        email: '',
        password: ''
      },
      validationSchema: SignInSchema,
      onSubmit: values => {
        mutation.mutate(values)
      }
    })

  return (
    <View className='flex-1 bg-white'>
      <StatusBar style='light' />

      <CustomKeyBoardView
        className='bg-white flex-1 relative'
        scrollEnabled={false}
      >
        <>
          <View className='relative'>
            <View
              style={{ paddingTop: top }}
              className=' w-full top-0 absolute'
            ></View>
            <Image
              source={require('../../../assets/images/image-51.png')}
              style={{ width: '100%', height: hp(35) }}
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
              <CustomText
                size={32}
                className=' font-bold tracking-[-1px] '
                color='#FFFFFF'
              >
                Sign In
              </CustomText>
              <CustomText
                size={16}
                color='#FFFFFF'
                className='opacity-80 pr-10 mt-2 tracking-tighter'
              >
                Sign in to your existing account to begin your journey
              </CustomText>
            </View>
          </View>

          <View className='flex-1 bg-white px-5' style={{ paddingTop: hp(4) }}>
            <View className='gap-4'>
              <CustomInput
                type='email'
                placeholder='Email address'
                className='w-full'
                autoCapitalize='none'
                value={values.email}
                onChangeText={handleChange('email')}
                onBlur={handleBlur('email')}
                error={touched.email && errors.email ? errors.email : undefined}
              />
              <CustomInput
                type='password'
                placeholder='Password'
                className='w-full'
                value={values.password}
                onChangeText={handleChange('password')}
                onBlur={handleBlur('password')}
                error={
                  touched.password && errors.password
                    ? errors.password
                    : undefined
                }
              />
            </View>

            <TouchableOpacity
              className='mt-4'
              onPress={() => router.navigate('/(auth)/forgot-password')}
            >
              <CustomText
                color='#0047FF'
                className='tracking-tight text-center font-semibold'
                size={14}
              >
                Forgot password?
              </CustomText>
            </TouchableOpacity>

            <CustomButton
              label='Sign In'
              className='mt-4 mb-0'
              onPress={() => handleSubmit()}
              loading={mutation.isPending}
            />

            <View
              className='flex-row items-center max-w-[100%] mx-auto'
              style={{ marginVertical: hp(2.2) }}
            >
              <LinearGradient
                colors={['#D1D1D1', 'rgba(0,0,0,0)']}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                style={{ flex: 1, height: 1 }}
              />
              <CustomText
                className='px-3 text-[#61646B] tracking-tight'
                size={14}
              >
                Don’t have an account?
              </CustomText>
              <LinearGradient
                colors={['rgba(0,0,0,0)', '#D1D1D1']}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                style={{ flex: 1, height: 1 }}
              />
            </View>

            <CustomButton
              label='Create Account'
              className=' bg-black/5 items-center justify-center mb-0'
              textClassName='text-black font-semibold tracking-tight'
              onPress={() => router.navigate('/(auth)/create-account')}
            />

           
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
                  onPress={() => WebBrowser.openBrowserAsync('https://homello.org/privacy-policy').catch(err => console.log("Couldn't load page", err))}
                >
                  <CustomText
                    size={disclaimerFontSize}
                    className='text-black tracking-tight'
                    style={{ textDecorationLine: 'underline', lineHeight: disclaimerLineHeight }}
                  >
                    {' '}Privacy Policy
                  </CustomText>
                </Pressable>
                <CustomText
                  size={disclaimerFontSize}
                  className='text-black/60 text-center tracking-tight'
                  style={{ lineHeight: disclaimerLineHeight }}
                >
                  {' '}and 
                </CustomText>
                <Pressable
                  onPress={() => WebBrowser.openBrowserAsync('https://homello.org/terms-of-service').catch(err => console.log("Couldn't load page", err))}
                >
                  <CustomText
                    size={disclaimerFontSize}
                    className='text-black tracking-tight'
                    style={{ textDecorationLine: 'underline', lineHeight: disclaimerLineHeight }}
                  >
                    {' '}Terms and Conditions
                  </CustomText>
                </Pressable>
              </View>
            </View>
            <TouchableOpacity
              className='items-center mt-6'
              onPress={() => {
                setGuest()
                router.replace(APP_AUTH_DEFAULT_PATH)
              }}
            >
              <CustomText
                className='text-primary  font-semibold tracking-tight'
                size={14}
                style={{ textDecorationLine: 'underline' }}
              >
                Continue as Guest
              </CustomText>
            </TouchableOpacity>
          </View>
        </>
      </CustomKeyBoardView>
    </View>
  )
}

export default SignInScreen
