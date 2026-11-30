import { Tabs } from 'expo-router';
import React from 'react';

import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Ionicons } from '@expo/vector-icons';

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        headerShown: false,
        tabBarButton: HapticTab,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="house.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="vocabulary"
        options={{
          title: 'Từ vựng',
          tabBarIcon: ({ color }) => <Ionicons size={28} name="library" color={color} />,
        }}
      />
      <Tabs.Screen
        name="listening"
        options={{
          title: 'Nghe',
          tabBarIcon: ({ color }) => <Ionicons size={28} name="headset" color={color} />,
        }}
      />
      <Tabs.Screen
        name="reading"
        options={{
          title: 'Đọc hiểu',
          tabBarIcon: ({ color }) => <Ionicons size={28} name="book" color={color} />,
        }}
      />
      <Tabs.Screen
        name="writing"
        options={{
          title: 'Viết & Dịch',
          tabBarIcon: ({ color }) => <Ionicons size={28} name="pencil" color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Hồ sơ',
          tabBarIcon: ({ color }) => <Ionicons size={28} name="person" color={color} />,
          href: null,
        }}
      />
    </Tabs>
  );
}
