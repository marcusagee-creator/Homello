import React, { useMemo, useState } from 'react'
import {
  View,
  Pressable,
  ImageBackground,
  ScrollView,
  Dimensions,
  Share,
  Alert,
  Platform
} from 'react-native'
import Animated, {
  FadeInDown,
  FadeOutUp,
  LinearTransition
} from 'react-native-reanimated'
import { BlurView } from 'expo-blur'
import { router } from 'expo-router'
import FullScreenImageViewer from '@/components/custom/FullScreenImageViewer'

const WEB_BASE_URL =
  process.env.EXPO_PUBLIC_WEB_URL?.replace(/\/$/, '') || 'https://homello.org'

const BlurViewComponent = BlurView as unknown as React.ComponentType<any>

import BackIcon from '@/assets/icons/BackIcon'
import HeartIcon from '@/assets/icons/home/HeartIcon'
import ShareIcon from '@/assets/icons/listing/ShareIcon'
import CustomText from '@/components/text/CustomText'
import { useBookmarks } from '@/hooks/useBookmarks'
import { FileText, MoreVertical, Sofa } from 'lucide-react-native'
import { useAuthStore } from '@/store'

const ACTION_BUTTON_CLASS =
  'w-12 h-12 rounded-full bg-white/95 border border-black/10 items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.18)]'

const { width: SCREEN_WIDTH } = Dimensions.get('window')

type ListingDetailsHeroProps = {
  propertyId: string
  isFavorite: boolean
  images: any[]
  height: number
  topPadding: number
  onBackPress: () => void
  isMls: boolean
  onManageContract?: () => void
}

export default function ListingDetailsHero ({
  propertyId,
  images,
  height,
  topPadding,
  onBackPress,
  isMls,
  onManageContract
}: ListingDetailsHeroProps) {
  const { toggleBookmark, isBookmarked, isPending } = useBookmarks()
  const scrollRef = React.useRef<ScrollView>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [isActionsOpen, setIsActionsOpen] = useState(false)
  const { isGuest, logoutGuest } = useAuthStore(state => state)

  const isFavorite = isBookmarked(propertyId)

  const handleToggleBookmark = () => {
    toggleBookmark(propertyId)
  }

  const handleFurniturePreview = () => {
    if (isGuest) {
      Alert.alert(
        'Sign in to continue',
        'You need an account to bookmark properties.',
        [
          {
            text: 'Sign In',
            onPress: () => logoutGuest({ redirectUrl: '/(auth)/sign-in' })
          },
          {
            text: 'Create Account',
            onPress: () =>
              logoutGuest({ redirectUrl: '/(auth)/create-account' })
          },
          { text: 'Cancel', style: 'cancel' }
        ]
      )
      return
    }

    setIsActionsOpen(false)
    router.navigate({
      pathname: '/furniture-preview/[propertyId]',
      params: {
        propertyId,
        roomImage: images[activeIndex] || ''
      }
    })
  }

  const dots = useMemo(() => {
    const maxDots = 5
    const safeMax = Math.min(maxDots, images.length)
    const start = Math.max(
      0,
      Math.min(activeIndex - Math.floor(safeMax / 2), images.length - safeMax)
    )
    return Array.from({ length: safeMax }, (_, i) => start + i)
  }, [activeIndex, images.length])

  const handleMomentumScrollEnd: React.ComponentProps<
    typeof ScrollView
  >['onMomentumScrollEnd'] = e => {
    const next = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH)
    const clamped = Math.max(0, Math.min(images.length - 1, next))
    setActiveIndex(clamped)
  }

  const closeFullscreen = () => {
    setIsFullscreen(false)
    scrollRef.current?.scrollTo({
      x: SCREEN_WIDTH * activeIndex,
      animated: false
    })
  }

  const handleShare = async () => {
    setIsActionsOpen(false)
    try {
      // HTTPS so messengers make the link tappable; landing opens the app
      const url = `${WEB_BASE_URL}/listing/${propertyId}?isMls=${String(isMls)}`

      // iOS concatenates message + url; Android ignores url and only uses message
      await Share.share(
        Platform.OS === 'ios'
          ? {
              message: 'Check out this property:',
              url
            }
          : {
              message: `Check out this property: ${url}`
            }
      )
    } catch (error) {
      console.error('Error sharing:', error)
    }
  }

  return (
    <View style={{ width: SCREEN_WIDTH, height }}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleMomentumScrollEnd}
      >
        {images.length > 0 ? (
          images.map((src, idx) => (
            <Pressable key={`${idx}`} onPress={() => setIsFullscreen(true)}>
              <ImageBackground
                source={typeof src === 'string' ? { uri: src } : src}
                style={{ width: SCREEN_WIDTH, height }}
                resizeMode='cover'
              />
            </Pressable>
          ))
        ) : (
          <View
            style={{ width: SCREEN_WIDTH, height }}
            className='bg-gray-100'
          />
        )}
      </ScrollView>

      <FullScreenImageViewer
        visible={isFullscreen}
        images={images}
        activeIndex={activeIndex}
        onClose={closeFullscreen}
        onIndexChange={index => setActiveIndex(index)}
        topPadding={topPadding}
      />

      {/* Top Navigation */}
      <View
        style={{
          paddingTop: topPadding,
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0
        }}
        className='px-5 flex-row items-start'
      >
        <Pressable
          className='w-12 h-12 rounded-full bg-white/95 border border-black/10 items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.18)]'
          onPress={onBackPress}
        >
          <BackIcon />
        </Pressable>

        <View className='ml-auto items-end'>
          <Pressable
            onPress={() => setIsActionsOpen(prev => !prev)}
            className={ACTION_BUTTON_CLASS}
            accessibilityRole='button'
            accessibilityLabel={
              isActionsOpen ? 'Close actions menu' : 'Open actions menu'
            }
          >
            <MoreVertical size={22} color='#111827' />
          </Pressable>

          {isActionsOpen && (
            <Animated.View
              entering={FadeInDown.duration(220).springify().damping(18)}
              exiting={FadeOutUp.duration(160)}
              layout={LinearTransition.springify().damping(18)}
              className='mt-3 items-end gap-3'
            >
              <Animated.View
                entering={FadeInDown.delay(40).duration(200)}
                exiting={FadeOutUp.duration(120)}
              >
                <Pressable onPress={handleShare} className={ACTION_BUTTON_CLASS}>
                  <ShareIcon size={22} color='#111827' />
                </Pressable>
              </Animated.View>

              <Animated.View
                entering={FadeInDown.delay(80).duration(200)}
                exiting={FadeOutUp.duration(120)}
              >
                <Pressable
                  onPress={handleFurniturePreview}
                  className={ACTION_BUTTON_CLASS}
                >
                  <Sofa size={22} color='#111827' />
                </Pressable>
              </Animated.View>

              <Animated.View
                entering={FadeInDown.delay(120).duration(200)}
                exiting={FadeOutUp.duration(120)}
              >
                <Pressable
                  onPress={handleToggleBookmark}
                  disabled={isPending}
                  className={ACTION_BUTTON_CLASS}
                >
                  <HeartIcon
                    size={22}
                    color={isFavorite ? '#EF4444' : '#111827'}
                    fill={isFavorite ? '#EF4444' : 'transparent'}
                  />
                </Pressable>
              </Animated.View>

              {!!onManageContract && (
                <Animated.View
                  entering={FadeInDown.delay(160).duration(200)}
                  exiting={FadeOutUp.duration(120)}
                >
                  <Pressable
                    onPress={() => {
                      setIsActionsOpen(false)
                      onManageContract()
                    }}
                    className={ACTION_BUTTON_CLASS}
                    accessibilityRole='button'
                    accessibilityLabel='Manage contract'
                  >
                    <FileText size={22} color='#111827' />
                  </Pressable>
                </Animated.View>
              )}
            </Animated.View>
          )}
        </View>
      </View>

      {/* Bottom Controls */}
      <View className='absolute bottom-4 left-5 right-5 flex-row justify-between items-center'>
        <View className=' flex-1 flex-row justify-start'></View>

        {/* Dots */}
        <View className='items-center'>
          <View className='flex-row items-center gap-2'>
            {dots.map((idx, i) => {
              const isActive = idx === activeIndex
              const isEdge = i === 0 || i === dots.length - 1
              const size = isActive ? 10 : isEdge ? 6 : 8
              const opacity = isActive ? 1 : isEdge ? 0.5 : 0.7
              return (
                <View
                  key={`${idx}`}
                  style={{
                    width: size,
                    height: size,
                    borderRadius: size / 2,
                    opacity,
                    backgroundColor: '#FFFFFF'
                  }}
                />
              )
            })}
          </View>
        </View>

        {/* Count */}
        <View className=' flex-1  flex-row justify-end'>
          <View className='rounded-full overflow-hidden'>
            <BlurViewComponent intensity={30} tint='dark'>
              <View className='bg-black/35 px-3 py-1.5 border border-white/30'>
                <CustomText
                  className='text-white font-semibold tracking-tight'
                  size={13}
                >
                  {images.length > 0
                    ? `${activeIndex + 1}/${images.length}`
                    : '0/0'}
                </CustomText>
              </View>
            </BlurViewComponent>
          </View>
        </View>
      </View>
    </View>
  )
}
