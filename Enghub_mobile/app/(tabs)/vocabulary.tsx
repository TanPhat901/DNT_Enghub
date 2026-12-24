import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity, TextInput } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useTopics } from '@/src/features/vocabulary/hooks';
import { Topic } from '@/src/features/vocabulary/api';
import { getSavedWordIds } from '@/src/features/vocabulary/savedWordsStorage';
import AppCard from '@/src/core/components/ui/AppCard';
import { showAlert } from '@/src/core/utils/alert';

// Lighter, more modern icon backgrounds with colored icons
const TOPIC_STYLES = [
  { bg: '#EFF6FF', color: '#3B82F6', icon: 'bar-chart' }, // Blue
  { bg: '#F0FDF4', color: '#22C55E', icon: 'people' },    // Green
  { bg: '#FDF2F8', color: '#EC4899', icon: 'briefcase' }, // Pink
  { bg: '#faf8ff', color: '#60a5fa', icon: 'desktop' },   // Orange
  { bg: '#F5F3FF', color: '#8B5CF6', icon: 'bulb' },      // Purple
  { bg: '#F0FDFA', color: '#14B8A6', icon: 'book' },      // Teal
];

export default function VocabularyScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { topics, dueWordsCount, learnedCount, isLoading, error, refetch } = useTopics();
  const [searchQuery, setSearchQuery] = useState('');
  const [savedCount, setSavedCount] = useState(0);

  useFocusEffect(
    React.useCallback(() => {
      getSavedWordIds().then(ids => setSavedCount(ids.length));
    }, [])
  );

  const handleScan = async () => {
    // Request permissions
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      showAlert('Cần cấp quyền', 'Cần cấp quyền truy cập thư viện ảnh để sử dụng tính năng này!');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: 'images',
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      router.push({ 
        pathname: '/vocabulary/scanner', 
        params: { imageUri: result.assets[0].uri } 
      });
    }
  };

  const renderTopic = ({ item, index }: { item: Topic, index: number }) => {
    const style = TOPIC_STYLES[index % TOPIC_STYLES.length];

    return (
      <TouchableOpacity 
        activeOpacity={0.8}
        onPress={() => router.push({ pathname: '/vocabulary/[id]', params: { id: item.id } })}
      >
        <AppCard style={styles.topicCard}>
          <View style={[styles.iconBox, { backgroundColor: style.bg }]}>
            <Ionicons name={style.icon as any} size={26} color={style.color} />
          </View>
          
          <View style={styles.topicInfo}>
            <Text style={styles.topicName}>{item.name}</Text>
            <Text style={styles.topicDesc} numberOfLines={2}>{item.description}</Text>
          </View>
          
          <View style={styles.chevronWrapper}>
            <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
          </View>
        </AppCard>
      </TouchableOpacity>
    );
  };

  const filteredTopics = topics?.filter(t => t.name.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <View style={styles.container}>
      {/* Premium Header */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 16) }]}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.title}>Từ vựng TOEIC</Text>
            <Text style={styles.subtitle}>Chinh phục mọi chủ đề</Text>
          </View>
          <View style={styles.headerIcon}>
            <Ionicons name="library" size={32} color="rgba(255,255,255,0.2)" />
          </View>
        </View>
        
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#94A3B8" style={styles.searchIcon} />
          <TextInput 
            style={styles.searchInput}
            placeholder="Tìm kiếm chủ đề..."
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {/* Floating Stats - Pulling them up cleanly */}
      <View style={styles.statsWrapper}>
        <View style={styles.statsContainer}>
          <View style={styles.statBox}>
            <Text style={[styles.statNumber, { color: '#3B82F6' }]}>{learnedCount}</Text>
            <Text style={styles.statLabel}>Đã học</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={[styles.statNumber, { color: '#EF4444' }]}>{dueWordsCount}</Text>
            <Text style={styles.statLabel}>Cần ôn</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={[styles.statNumber, { color: '#F59E0B' }]}>{savedCount}</Text>
            <Text style={styles.statLabel}>Đã lưu</Text>
          </View>
        </View>
      </View>

      {/* Main Content Area */}
      <FlatList
        data={filteredTopics}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderTopic}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <>
            {/* Attention Banner */}
            {dueWordsCount > 0 && (
              <TouchableOpacity 
                activeOpacity={0.9}
                style={styles.reviewBanner}
                onPress={() => router.push({ pathname: '/vocabulary/flashcard', params: { mode: 'review' } })}
              >
                <View style={styles.bannerIconBg}>
                  <Ionicons name="flame" size={24} color="#EF4444" />
                </View>
                <View style={styles.bannerTextContainer}>
                  <Text style={styles.bannerTitle}>Ôn tập ngay!</Text>
                  <Text style={styles.bannerSubtitle}>Bạn có {dueWordsCount} từ đang chờ được ôn tập.</Text>
                </View>
                <Ionicons name="arrow-forward-circle" size={32} color="#EF4444" />
              </TouchableOpacity>
            )}

            {/* AI Notebook Banner */}
            <TouchableOpacity 
              activeOpacity={0.9}
              style={[styles.reviewBanner, { backgroundColor: '#EFF6FF', borderColor: '#BFDBFE', marginBottom: 24 }]}
              onPress={() => router.push({ pathname: '/vocabulary/notebook' })}
            >
              <View style={[styles.bannerIconBg, { shadowColor: '#3B82F6' }]}>
                <Ionicons name="book" size={24} color="#3B82F6" />
              </View>
              <View style={styles.bannerTextContainer}>
                <Text style={[styles.bannerTitle, { color: '#1E3A8A' }]}>Sổ tay AI</Text>
                <Text style={[styles.bannerSubtitle, { color: '#1E40AF' }]}>Xem lại các ngữ cảnh giao tiếp đã lưu</Text>
              </View>
              <Ionicons name="arrow-forward-circle" size={32} color="#3B82F6" />
            </TouchableOpacity>

            <Text style={styles.sectionTitle}>Danh sách chủ đề</Text>
          </>
        }
        ListEmptyComponent={
          error ? (
            <View style={styles.centerContainer}>
              <Ionicons name="cloud-offline" size={56} color="#94A3B8" />
              <Text style={styles.errorText}>{error}</Text>
              <TouchableOpacity style={styles.retryButton} onPress={refetch}>
                <Ionicons name="refresh" size={20} color="#FFFFFF" />
                <Text style={styles.retryButtonText}>Thử lại</Text>
              </TouchableOpacity>
            </View>
          ) : isLoading ? (
            <View style={styles.centerContainer}>
              <ActivityIndicator size="large" color="#0E7490" />
            </View>
          ) : (
            <View style={styles.centerContainer}>
              <Ionicons name="search-outline" size={56} color="#CBD5E1" />
              <Text style={styles.emptyText}>Không tìm thấy chủ đề nào.</Text>
            </View>
          )
        }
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
    backgroundColor: '#60a5fa', // Vibrant yellow/orange
    paddingHorizontal: 24,
    paddingBottom: 48, // Extra padding for overlapping stats
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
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
    color: '#94A3B8',
    marginTop: 4,
    fontWeight: '500',
  },
  headerIcon: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: 12,
    borderRadius: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 52,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#0F172A',
    fontWeight: '500',
  },
  statsWrapper: {
    paddingHorizontal: 24,
    marginTop: -30,
    zIndex: 10,
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingVertical: 16,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 6,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 4,
  },
  statNumber: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 40,
  },
  reviewBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    padding: 16,
    borderRadius: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  bannerIconBg: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 16,
    shadowColor: '#EF4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  bannerTextContainer: {
    flex: 1,
    marginLeft: 16,
    marginRight: 12,
  },
  bannerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#991B1B',
    marginBottom: 2,
  },
  bannerSubtitle: {
    fontSize: 13,
    color: '#B91C1C',
    lineHeight: 18,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 16,
  },
  topicCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 12,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  iconBox: {
    width: 56,
    height: 56,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  topicInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  topicName: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 4,
  },
  topicDesc: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 18,
  },
  chevronWrapper: {
    marginLeft: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerContainer: {
    paddingVertical: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    fontSize: 15,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 16,
    gap: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  emptyText: {
    fontSize: 16,
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 16,
    fontWeight: '500',
  },
});
