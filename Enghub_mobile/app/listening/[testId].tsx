import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LISTENING_PARTS, ListeningPart } from '@/src/features/listening/api';

export default function ListeningTestDetailScreen() {
  const { testId } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const renderPart = ({ item, index }: { item: ListeningPart, index: number }) => (
    <TouchableOpacity
      activeOpacity={0.8}
      style={styles.partCard}
      onPress={() => router.push({
        pathname: '/listening/dictation/[testId]/[partId]',
        params: { testId: testId as string, partId: (index + 1).toString() }
      })}
    >
      <View style={styles.partIcon}>
        <Ionicons name="headset" size={24} color="#EF4444" />
      </View>
      <View style={styles.partInfo}>
        <Text style={styles.partTitle}>{item.name}: {item.title}</Text>
        <Text style={styles.partDesc}>{item.description}</Text>
        <View style={styles.partMeta}>
          <Text style={styles.metaText}>{item.questionsCount} câu</Text>
          <Text style={styles.metaDivider}>•</Text>
          <Text style={styles.metaText}>{item.accent}</Text>
        </View>
      </View>
      <Ionicons name="chevron-forward" size={24} color="#CBD5E1" />
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      
      {/* Custom Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chọn phần luyện tập</Text>
        <View style={{ width: 24 }} />
      </View>

      <FlatList
        data={LISTENING_PARTS}
        keyExtractor={(item) => item.id}
        renderItem={renderPart}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#60a5fa',
  },
  backButton: {
    padding: 8,
    marginLeft: -8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  list: {
    padding: 16,
  },
  partCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  partIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FEF2F2',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  partInfo: {
    flex: 1,
  },
  partTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 4,
  },
  partDesc: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 8,
  },
  partMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94A3B8',
  },
  metaDivider: {
    fontSize: 12,
    color: '#CBD5E1',
    marginHorizontal: 6,
  }
});
