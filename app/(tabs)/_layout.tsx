import React from 'react'
import { Tabs } from 'expo-router'
import TabBar from '@/components/TabBar'

export default function TabLayout () {
  return (
    <Tabs
      initialRouteName="index"
      tabBar={props => <TabBar {...props} />}
      screenOptions={{
        headerShown: false
      }}
    >
      <Tabs.Screen name='search' options={{ title: 'Search' }} />
      <Tabs.Screen name='chat' options={{ title: 'Chat' }} />
      <Tabs.Screen name='index' options={{ title: 'Home' }} />
      <Tabs.Screen name='notifications' options={{ title: 'Notifications' }} />
      <Tabs.Screen name='profile' options={{ title: 'Profile' }} />
    </Tabs>
  )
}
