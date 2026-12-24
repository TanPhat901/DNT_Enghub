import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import AppCard from '@/src/core/components/ui/AppCard';
import { ReadingLesson } from '@/src/features/reading/api';
import { Ionicons } from '@expo/vector-icons';
import { useReadingLessons } from '@/src/features/reading/hooks';

export default function ReadingScreen() {
  const { lessons, isLoading, error, refetch } = useReadingLessons();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'SINGLE' | 'DOUBLE' | 'TRIPLE'>('ALL');

  const filteredLessons = useMemo(() => {
    if (activeFilter === 'ALL') return lessons;
    return lessons.filter(l => l.reading_type === activeFilter);
  }, [lessons, activeFilter]);

  const FilterTab = ({ label, value }: { label: string, value: any }) => (
    <TouchableOpacity 
      style={[styles.filterTab, activeFilter === value && styles.filterTabActive]}
      onPress={() => setActiveFilter(value)}
      activeOpacity={0.7}
    >
      <Text style={[styles.filterText, activeFilter === value && styles.filterTextActive]}>{label}</Text>
    </TouchableOpacity>
  );

  const getReadingTypeLabel = (type?: string) => {
    switch(type) {
      case 'SINGLE': return 'Đoạn đơn';
      case 'DOUBLE': return 'Đoạn đôi';
      case 'TRIPLE': return 'Đoạn ba';
      default: return type || 'N/A';
    }
  };

  const renderLesson = ({ item }: { item: ReadingLesson }) => (
    <TouchableOpacity activeOpacity={0.8} onPress={() => router.push({ pathname: '/reading/[id]', params: { id: item.id } })}>
      <AppCard style={styles.card}>
        <View style={styles.cardIconBg}>
          <Text style={styles.cardEmoji}>📖</Text>
        </View>
        
        <View style={styles.cardBody}>
          <Text style={styles.titleVi} numberOfLines={2}>{item.title_vi || item.title}</Text>
          <Text style={styles.testInfo}>
            {item.test_title || 'Luyện đọc Part 7'} • Group {item.group_order ?? 1}
          </Text>
          <View style={styles.cardFooter}>
            <View style={styles.badge}>
              <Ionicons name="book" size={14} color="#64748B" style={styles.badgeIcon} />
              <Text style={styles.badgeText}>{getReadingTypeLabel(item.reading_type)}</Text>
            </View>
            <View style={styles.badge}>
              <Ionicons name="text" size={14} color="#64748B" style={styles.badgeIcon} />
              <Text style={styles.badgeText}>{item.vocabulary_hints?.length ?? 0} từ vựng</Text>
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
            <Text style={styles.title}>Luyện Đọc</Text>
            <Text style={styles.subtitle}>Đọc hiểu song ngữ Part 7</Text>
          </View>
          <View style={styles.headerIcon}>
            <Ionicons name="book" size={36} color="rgba(255,255,255,0.3)" />
          </View>
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.filterContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
            <FilterTab label="Tất cả" value="ALL" />
            <FilterTab label="Đoạn đơn" value="SINGLE" />
            <FilterTab label="Đoạn đôi" value="DOUBLE" />
            <FilterTab label="Đoạn ba" value="TRIPLE" />
          </ScrollView>
        </View>

        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleWrapper}>
            <View style={[styles.sectionTitleIndicator, { backgroundColor: '#60a5fa' }]} />
            <Text style={styles.sectionTitle}>Danh sách bài đọc</Text>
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
            data={filteredLessons}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderLesson}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={[styles.centerContainer, { paddingTop: 60 }]}>
                <Text style={{ color: '#64748B' }}>Chưa có bài đọc nào trên hệ thống.</Text>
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
    marginTop: -20, 
    backgroundColor: '#F3F4F6',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  filterContainer: {
    marginTop: 16,
    marginBottom: 8,
  },
  filterScroll: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  filterTab: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  filterTabActive: {
    backgroundColor: '#FFFBEB',
    borderColor: '#60a5fa',
  },
  filterText: {
    color: '#6B7280',
    fontWeight: '700',
    fontSize: 14,
  },
  filterTextActive: {
    color: '#60a5fa', // Darker yellow/orange for text
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  sectionTitleWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitleIndicator: {
    width: 4,
    height: 16,
    backgroundColor: '#60a5fa', 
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
    backgroundColor: '#faf8ff', // Light orange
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
