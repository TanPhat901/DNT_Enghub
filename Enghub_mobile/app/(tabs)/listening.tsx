import React from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import AppCard from '@/src/core/components/ui/AppCard';
import { PublishedTest } from '@/src/features/listening/api';
import { Ionicons } from '@expo/vector-icons';
import { useListeningTests } from '@/src/features/listening/hooks';

export default function ListeningScreen() {
  const { tests, isLoading, error, refetch } = useListeningTests();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const renderTest = ({ item }: { item: PublishedTest }) => (
    <TouchableOpacity activeOpacity={0.8} onPress={() => router.push({ pathname: '/listening/[testId]', params: { testId: item.id } })}>
      <AppCard style={styles.card}>
        <View style={styles.cardIconBg}>
          <Text style={styles.cardEmoji}>🎧</Text>
        </View>
        
        <View style={styles.cardBody}>
          <Text style={styles.titleVi} numberOfLines={2}>{item.title}</Text>
          <Text style={styles.testInfo}>
            {item.collectionName || 'Luyện tập'} • {item.testNumber ? `Test ${item.testNumber}` : 'Full Test'}
          </Text>
          <View style={styles.cardFooter}>
            <View style={styles.badge}>
              <Ionicons name="list" size={14} color="#64748B" style={styles.badgeIcon} />
              <Text style={styles.badgeText}>{item.totalQuestions || 100} câu</Text>
            </View>
            <View style={styles.badge}>
              <Ionicons name="time" size={14} color="#64748B" style={styles.badgeIcon} />
              <Text style={styles.badgeText}>{item.durationMinutes || 45} phút</Text>
            </View>
          </View>
        </View>
        
        <View style={styles.chevronWrapper}>
          <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
        </View>
      </AppCard>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Vibrant Header */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 16) }]}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.title}>Luyện Nghe</Text>
            <Text style={styles.subtitle}>Chép chính tả Part 1-4</Text>
          </View>
          <View style={styles.headerIcon}>
             <Ionicons name="headset" size={36} color="rgba(255,255,255,0.3)" />
          </View>
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleWrapper}>
            <View style={styles.sectionTitleIndicator} />
            <Text style={styles.sectionTitle}>Danh sách bài nghe</Text>
          </View>
        </View>

        {isLoading ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color="#60a5fa" />
          </View>
        ) : error ? (
          <View style={styles.centerContainer}>
            <Ionicons name="cloud-offline-outline" size={40} color="#94A3B8" />
            <Text style={{ color: '#475569', textAlign: 'center', marginTop: 12, marginBottom: 16 }}>{error}</Text>
            <TouchableOpacity onPress={refetch} style={{ backgroundColor: '#60a5fa', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10 }}>
              <Text style={{ color: '#FFFFFF', fontWeight: '600' }}>Thử lại</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={tests}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderTest}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={[styles.centerContainer, { paddingTop: 60 }]}>
                <Text style={{ color: '#64748B' }}>Chưa có bài nghe nào trên hệ thống.</Text>
              </View>
            }
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  header: {
    backgroundColor: '#60a5fa',
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    marginTop: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 4,
    fontWeight: '600',
  },
  headerIcon: {
    padding: 12,
  },
  content: {
    flex: 1,
    marginTop: -20, // Overlap list slightly
    backgroundColor: '#F3F4F6',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 24,
    marginBottom: 16,
  },
  sectionTitleWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitleIndicator: {
    width: 4,
    height: 16,
    backgroundColor: '#3B82F6', // Blue indicator
    borderRadius: 2,
    marginRight: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginBottom: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 4,
  },
  cardIconBg: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#EFF6FF', // Light blue
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  cardEmoji: {
    fontSize: 28,
  },
  cardBody: {
    flex: 1,
  },
  titleVi: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
    lineHeight: 22,
  },
  testInfo: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 12,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
  },
  badgeIcon: {
    marginRight: 4,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4B5563',
  },
  chevronWrapper: {
    padding: 4,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 40,
  }
});
