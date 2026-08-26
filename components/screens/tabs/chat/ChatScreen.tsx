import React, { useState, useCallback } from 'react'
import { FlatList, View, Pressable, ActivityIndicator } from 'react-native'
import moment from 'moment'
import CustomText from '@/components/text/CustomText'
import BackIcon from '@/assets/icons/BackIcon'
import useInsets from '@/hooks/useInsets'
import ChatItem from './components/ChatItem'
import ChatItemSkeleton from './components/ChatItemSkeleton'
import ChatTabs, { type TabType } from './components/ChatTabs'
import { useQuery } from '@tanstack/react-query'
import { chatService } from '@/lib/services/chatService'
import { InboxEntry } from '@/lib/graphql/graphql.schema'
import { useFocusEffect } from 'expo-router'

import { useAuthStore } from '@/store/useAuthStore'
import GuestAuthRequired from '@/components/custom/GuestAuthRequired'

interface ChatInboxItem {
  id: string
  name: string
  message: string
  date: string
  avatar: string | null
  avatars?: { url: string | null; name: string }[]
  isGroup?: boolean
  unread: number
  participantId: string | null
  participantName: string | null
  propertyId?: string | null
}

const ChatScreen = () => {
  const { top } = useInsets()
  const [filters, setFilters] = useState<{ type: TabType }>({ type: 'All' })
  const currentUserId = useAuthStore(s => s.userId)

  const {
    data: inboxData = [],
    isLoading: loading,
    refetch
  } = useQuery<ChatInboxItem[]>({
    queryKey: ['inbox', filters.type, currentUserId],
    enabled: !!currentUserId,
    queryFn: async () => {
      const inbox = await chatService.getInbox(50)
      console.log('[ChatScreen] currentUserId:', currentUserId)
      console.log('[ChatScreen] inbox count:', inbox.length)
      inbox.forEach((entry, i) => {
        console.log(
          `[ChatScreen] entry ${i} participants:`,
          entry.conversation.participants.map(p => p.userId)
        )
      })

      const mappedInbox = inbox.map((entry: InboxEntry) => {
        // Find the other participant in direct chats
        const otherParticipant = entry.conversation.participants.find(
          p => p.userId !== currentUserId
        )

        const isGroup =
          entry.conversation.participants.length > 2 ||
          !!entry.conversation.name

        const name =
          entry.conversation.name ||
          (otherParticipant
            ? `${otherParticipant.firstName} ${otherParticipant.lastName}`
            : 'Unknown User')

        const avatars = entry.conversation.participants
          .filter(p => p.userId !== currentUserId)
          .map(p => ({
            url: (p.profileImage as any)?.url || null,
            name: `${p.firstName} ${p.lastName}`
          }))

        const avatar = otherParticipant?.profileImage?.url || null

        return {
          id: entry.conversation.id,
          name,
          message: entry.conversation.lastMessage?.text || 'No messages yet',
          date: entry.conversation.lastMessage?.createdAt
            ? moment(entry.conversation.lastMessage.createdAt).calendar(null, {
                sameDay: 'LT',
                lastDay: '[Yesterday]',
                lastWeek: 'ddd',
                sameElse: 'MMM D'
              })
            : '',
          avatar,
          avatars,
          isGroup,
          unread: entry.unreadCount,
          participantId: otherParticipant?.userId || null,
          participantName: name,
          propertyId: (entry.conversation as any).property || null
        }
      })

      if (filters.type === 'Unread') {
        return mappedInbox.filter(item => item.unread > 0)
      }

      return mappedInbox
    }
  })

  console.log(inboxData)

  useFocusEffect(
    useCallback(() => {
      refetch()
    }, [refetch])
  )

  return (
    <GuestAuthRequired>
      <View style={{ paddingTop: top }} className='flex-1 bg-white'>
        <View className='flex-row items-center px-5 pt-4 pb-4 bg-white'>
          <Pressable className='w-10 h-10 rounded-full border border-gray-200 items-center justify-center active:bg-gray-50 mr-4'>
            <BackIcon size={20} color='#111827' />
          </Pressable>
          <CustomText size='xl' className='text-gray-900 font-bold'>
            Messages
          </CustomText>
        </View>

        <ChatTabs
          activeTab={filters.type}
          onTabChange={type => setFilters({ type })}
        />

        <View className='flex-1 border-t border-black/10 mt-5'>
          {loading && inboxData.length === 0 ? (
            <View className='flex-1'>
              {[...Array(6)].map((_, i) => (
                <ChatItemSkeleton key={i} />
              ))}
            </View>
          ) : (
            <FlatList
              data={inboxData}
              keyExtractor={item => item.id}
              renderItem={({ item }) => <ChatItem item={item} />}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 20 }}
              onRefresh={refetch}
              refreshing={loading}
              ListEmptyComponent={
                <View className='flex-1 items-center justify-center pt-10'>
                  <CustomText className='text-gray-500'>
                    No chats found
                  </CustomText>
                </View>
              }
            />
          )}
        </View>
      </View>
    </GuestAuthRequired>
  )
}

export default ChatScreen
