'use client'

import React, { useEffect, useMemo, useState } from 'react'
import {
  useSegments,
  router,
  useRootNavigationState,
  type Href
} from 'expo-router'
import { useAuthStore } from '@/store/useAuthStore'
import {
  APP_DEFAULT_GUEST_PATHS,
  APP_DEFAULT_AUTH_PATHS,
  APP_DEFAULT_PATH,
  APP_DEFAULT_ONBOARDING_PATHS,
  APP_GUEST_USER_PATHS,
  APP_AUTH_DEFAULT_PATH
} from '../config'
import { useUser } from '@/contexts'
import { useSettingModal } from '@/contexts/model-settings'
import { User } from '@/lib/graphql/graphql.schema'
import { getOnboardingNext } from '../onboarding'
import { useOnboardingStore } from '@/store/useOnboardingStore'

export const resolveUserRedirectPath = (
  user?: User | null,
  isGuest?: boolean,
  isGuestPath?: boolean,
  isOnboardingPath?: boolean,
  isGuestUserAllowedPath?: boolean,
  isAuthPath?: boolean,
  fullPathName?: string
): string | null => {
  if (!user && !isGuest) {
    if (!isGuestPath) return APP_DEFAULT_PATH
    return null
  }

  if (isGuest) {
    if (!isGuestUserAllowedPath && !isGuestPath) {
      return APP_AUTH_DEFAULT_PATH
    }
    return null
  }

  if (user?.userDetails?.isEmailVerified === false) {
    if (fullPathName !== '/(auth)/verify') return '/(auth)/verify'
    else if (fullPathName === '/(auth)/verify') return null
  }

  if (isOnboardingPath) {
    if (user?.isOnBoardingComplete === false) {
      return null
    }
    return APP_AUTH_DEFAULT_PATH
  }
  if (user?.roles && user?.roles?.length <= 0) {
    return '/(onboarding)'
  }
  if (user?.isOnBoardingComplete === false) {
    const skipped = useOnboardingStore.getState().skippedScreens
    const base =
      skipped.length > 0 ? skipped[skipped.length - 1] : '/(onboarding)'
    const next = getOnboardingNext(user?.roles?.[0] as string, base)
    return next || '/(onboarding)'
  } else {
    if (fullPathName?.includes('/(tabs)') || isAuthPath) return null
    return APP_AUTH_DEFAULT_PATH
  }
}

const AuthGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const rootNavigationState = useRootNavigationState()
  const segments = useSegments()
  const fullPathName = `/${segments.join('/')}`
  const isAuthenticated = useAuthStore(state => state.isAuthenticated)
  const isGuest = useAuthStore(state => state.isGuest)
  const user = useAuthStore(state => state.user)
  const { isLoading, allowRedirect } = useUser()
  const { closeModal, modals, openModal } = useSettingModal()

  const [hydrated, setHydrated] = useState(
    // prevent redirects until persist rehydrates
    (useAuthStore as any)?.persist?.hasHydrated?.() ?? false
  )

  useEffect(() => {
    const unsub = (useAuthStore as any)?.persist?.onHydrated?.(() =>
      setHydrated(true)
    )
    // In case onHydrated isn't available, mark hydrated on next tick
    if (!unsub && !hydrated) {
      const t = setTimeout(() => setHydrated(true), 0)
      return () => clearTimeout(t)
    }
    return unsub
  }, [])

  const isGuestPath = useMemo(() => {
    const cleanPathName = fullPathName.split('?')[0]
    return APP_DEFAULT_GUEST_PATHS.some(path => {
      if (path.includes('[id]')) {
        const pathPattern = new RegExp(`^${path.replace('[id]', '([^/]+)')}$`)
        return pathPattern.test(cleanPathName)
      }
      return path === cleanPathName
    })
  }, [fullPathName])

  const isOnboardingPath = useMemo(() => {
    const cleanPathName = fullPathName.split('?')[0]
    return APP_DEFAULT_ONBOARDING_PATHS.some(path => {
      if (path.includes('[id]')) {
        const pathPattern = new RegExp(`^${path.replace('[id]', '([^/]+)')}$`)
        return pathPattern.test(cleanPathName)
      }
      return path === cleanPathName
    })
  }, [fullPathName])

  const isAuthPath = useMemo(() => {
    const cleanPathName = fullPathName.split('?')[0]
    return APP_DEFAULT_AUTH_PATHS.some(path => {
      if (path.includes('[id]')) {
        const pathPattern = new RegExp(`^${path.replace('[id]', '([^/]+)')}$`)
        return pathPattern.test(cleanPathName)
      }
      return path === cleanPathName
    })
  }, [fullPathName])

  const isGuestUserAllowedPath = useMemo(() => {
    const cleanPathName = fullPathName.split('?')[0]
    return APP_GUEST_USER_PATHS.some(path => {
      if (path.includes('[id]')) {
        const pathPattern = new RegExp(`^${path.replace('[id]', '([^/]+)')}$`)
        return pathPattern.test(cleanPathName)
      }
      return path === cleanPathName
    })
  }, [fullPathName])

  useEffect(() => {
     if (fullPathName === '/' || !rootNavigationState?.key) return
    if (!hydrated || isLoading || isAuthenticated === undefined) return

    if (!allowRedirect) return

    const redirectPath = resolveUserRedirectPath(
      user,
      isGuest,
      isGuestPath,
      isOnboardingPath,
      isGuestUserAllowedPath,
      isAuthPath,
      fullPathName
    )

   
    if (redirectPath && redirectPath !== fullPathName) {
      router.replace(redirectPath as any);
    }


    
    // if (!isAuthenticated) {
    //   if (!isGuestPath) {
    //     router.replace(APP_DEFAULT_PATH)
    //   }
    //   return
    // } else {
    //   const target = resolveUserRedirectPath(
    //     user,
    //     isGuest,
    //     isGuestPath,
    //     isOnboardingPath,
    //     isGuestUserAllowedPath,
    //     isAuthPath,
    //     fullPathName
    //   )
    //   if (target && target !== fullPathName)
    //     router.replace(target as unknown as Href)
    // }
  }, [
    isAuthenticated,
    isGuest,
    isGuestPath,
    isGuestUserAllowedPath,
    fullPathName,
    hydrated,
    rootNavigationState?.key,
    user,
    isLoading,
    allowRedirect
  ])

  useEffect(() => {
    if (isLoading) {
      if (modals?.loading === true) {
        return
      }
      openModal('loading')
    } else {
      if (modals?.loading === false || !modals?.loading) {
        return
      }
      closeModal('loading')
    }
  }, [isLoading, modals?.loading, openModal, closeModal])
  return <>{children}</>
}

export default AuthGuard
