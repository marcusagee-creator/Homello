import { useEffect, useRef, useState } from 'react'
import { Socket } from 'socket.io-client'
import io from 'socket.io-client'
import { useAuthStore } from '@/store/useAuthStore'

export function useSocket() {
  const socket = useRef<Socket | null>(null)
  const token = useAuthStore(state => state.token)
  const user = useAuthStore(state => state.user)
  const isAuthenticated = useAuthStore(state => state.isAuthenticated)

  const [isConnected, setIsConnected] = useState<boolean>(false)
  const [hydrated, setHydrated] = useState(
    (useAuthStore as any)?.persist?.hasHydrated?.() ?? false
  )

  useEffect(() => {
    const unsub = (useAuthStore as any)?.persist?.onHydrated?.(() => setHydrated(true))
    if (!unsub && !hydrated) {
      const t = setTimeout(() => setHydrated(true), 0)
      return () => clearTimeout(t)
    }
    return unsub
  }, [])

  const userId = user?.id

  useEffect(() => {
    if (socket.current) {
      socket.current.disconnect()
      socket.current.removeAllListeners()
      socket.current = null
    }

    if (!hydrated) return

    if (!isAuthenticated || !userId || !token) {
      setIsConnected(false)
      return
    }

    try {

      const SOCKET_URL = process.env.EXPO_PUBLIC_SOCKET_URL as string

      socket.current = io(SOCKET_URL, {
        auth: {
          token: token
        },
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
        timeout: 10000,
        forceNew: true,
        transports: ['websocket']
      })

      socket.current.on('connect', () => {
        setIsConnected(true)
      })

      socket.current.on('connect_error', error => {
        console.log('Socket connection error:', JSON.stringify(error))
      })

      socket.current.on('disconnect', () => {
        setIsConnected(false)
      })

      return () => {
        if (socket.current) {
          socket.current.disconnect()
          socket.current.removeAllListeners()
        }
      }
    } catch (error) {
      console.log('Error initializing socket:', JSON.stringify(error))
    }

    return () => {
      if (socket.current) {
        socket.current.disconnect()
        socket.current.removeAllListeners()
      }
    }
  }, [hydrated, userId, isAuthenticated, token])

  const connect = () => {
    if (socket.current && !socket.current.connected) {
      socket.current.connect()
    }
  }

  return {
    isConnected,
    connect,
    socket: socket?.current
  }
}
