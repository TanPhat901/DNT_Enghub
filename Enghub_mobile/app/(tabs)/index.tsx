import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, useWindowDimensions, Alert, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import AppCard from '@/src/core/components/ui/AppCard';
import { useState } from 'react';
import { showAlert } from '@/src/core/utils/alert';

const mockVocabularyDb = [
  { id: 1, word: 'abandon', meaning_vi: 'từ bỏ', pronunciation: '/əˈbæn.dən/' },
  { id: 2, word: 'ability', meaning_vi: 'khả năng', pronunciation: '/əˈbɪl.ə.ti/' },
  { id: 3, word: 'abnormal', meaning_vi: 'bất thường', pronunciation: '/æbˈnɔː.məl/' },
  { id: 4, word: 'contract', meaning_vi: 'hợp đồng', pronunciation: '/ˈkɒn.trækt/' },
  { id: 5, word: 'agreement', meaning_vi: 'thỏa thuận', pronunciation: '/əˈɡriː.mənt/' },
  { id: 6, word: 'assurance', meaning_vi: 'sự đảm bảo', pronunciation: '/əˈʃɔː.rəns/' },
  { id: 7, word: 'resolve', meaning_vi: 'giải quyết', pronunciation: '/rɪˈzɒlv/' },
  { id: 8, word: 'specific', meaning_vi: 'cụ thể', pronunciation: '/spəˈsɪf.ɪk/' },
  { id: 9, word: 'determine', meaning_vi: 'xác định', pronunciation: '/dɪˈtɜː.mɪn/' },
  { id: 10, word: 'establish', meaning_vi: 'thành lập', pronunciation: '/ɪˈstæb.lɪʃ/' },
];

// 8 Quick Actions reflecting ACTUAL features in the app
const GRID_ITEMS = [
  { id: 'vocab', icon: 'school', color: '#10B981', label: 'Từ vựng', route: '/(tabs)/vocabulary' },
  { id: 'listen', icon: 'headset', color: '#F59E0B', label: 'Nghe', route: '/(tabs)/listening' },
  { id: 'read', icon: 'book', color: '#60a5fa', label: 'Đọc hiểu', route: '/(tabs)/reading' },
  { id: 'write', icon: 'pencil', color: '#06B6D4', label: 'Viết & Dịch', route: '/(tabs)/writing' },
  { id: 'dictation', icon: 'mic', color: '#8B5CF6', label: 'Chính tả', route: '/(tabs)/listening' }, // Maps to listening dictation
  { id: 'ai_trans', icon: 'language', color: '#EC4899', label: 'Dịch AI', route: '/writing/translate?lang=en' }, // Maps to translation
  { id: 'game', icon: 'game-controller', color: '#EAB308', label: 'Trò chơi', route: '/vocabulary/blast' }, // Maps to Blast game
  { id: 'stats', icon: 'stats-chart', color: '#3B82F6', label: 'Tiến độ', route: '/profile/history' },
];

// Bottom grid reflecting actual utilities
const BOTTOM_LIST = [
  { id: 'b1', icon: '🧠', title: 'Học theo ngữ cảnh', subtitle: 'Ghi nhớ sâu bằng AI', route: '/(tabs)/vocabulary' },
  { id: 'b2', icon: '✨', title: 'Chấm điểm Viết', subtitle: 'Nhận xét chi tiết', route: '/writing/practice' },
  { id: 'b3', icon: '📖', title: 'Đọc song ngữ', subtitle: 'Luyện dịch Part 7', route: '/(tabs)/reading' },
  { id: 'b4', icon: '🤖', title: 'Sinh đề bài', subtitle: 'Tuỳ chọn mức độ', route: '/writing/generate' },
];

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<typeof mockVocabularyDb>([]);

  const handleSearch = (text: string) => {
    setSearchQuery(text);
    if (!text.trim()) {
      setSearchResults([]);
      return;
    }
    const lowerQ = text.toLowerCase();
    const filtered = mockVocabularyDb.filter(
      item => item.word.toLowerCase().includes(lowerQ) || item.meaning_vi.toLowerCase().includes(lowerQ)
    );
    setSearchResults(filtered);
  };

  const processScanResult = (result: ImagePicker.ImagePickerResult) => {
    if (!result.canceled && result.assets && result.assets.length > 0) {
      router.push({ 
        pathname: '/vocabulary/scanner', 
        params: { imageUri: result.assets[0].uri } 
      });
    }
  };

  const pickFromLibrary = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      showAlert('Lỗi', 'Cần quyền truy cập thư viện ảnh!');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: 'images',
      allowsEditing: true,
      quality: 0.8,
    });
    processScanResult(result);
  };

  const handleScan = () => {
    if (Platform.OS === 'web') {
      pickFromLibrary();
      return;
    }

    Alert.alert(
      'Quét từ vựng',
      'Bạn muốn sử dụng hình ảnh từ đâu?',
      [
        {
          text: 'Máy ảnh',
          onPress: async () => {
            const { status } = await ImagePicker.requestCameraPermissionsAsync();
            if (status !== 'granted') {
              showAlert('Lỗi', 'Cần quyền truy cập máy ảnh!');
              return;
            }
            const result = await ImagePicker.launchCameraAsync({
              allowsEditing: true,
              quality: 0.8,
            });
            processScanResult(result);
          }
        },
        {
          text: 'Thư viện ảnh',
          onPress: pickFromLibrary
        },
        { text: 'Hủy', style: 'cancel' }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        
        {/* Yellow Header */}
        <View style={[styles.header, { paddingTop: Math.max(insets.top, 16) }]}>
          <View style={styles.headerTop}>
            <TouchableOpacity onPress={() => router.push('/(tabs)/profile')}>
              <Ionicons name="person-circle-outline" size={32} color="#FFFFFF" />
            </TouchableOpacity>
            
            <View style={{ flex: 1, position: 'relative', zIndex: 100 }}>
              <View style={styles.searchBar}>
                <Ionicons name="search" size={20} color="#9CA3AF" style={styles.searchIcon} />
                <TextInput 
                  placeholder="Tìm kiếm từ vựng..."
                  placeholderTextColor="#9CA3AF"
                  style={styles.searchInput}
                  value={searchQuery}
                  onChangeText={handleSearch}
                  returnKeyType="search"
                />
                {searchQuery.length > 0 ? (
                  <TouchableOpacity onPress={() => handleSearch('')} style={styles.clearBtn}>
                    <Ionicons name="close-circle" size={18} color="#94A3B8" />
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity onPress={handleScan} style={styles.scanBtn}>
                    <Ionicons name="scan" size={20} color="#3B82F6" />
                  </TouchableOpacity>
                )}
              </View>

              {/* Dropdown Results */}
              {searchQuery.length > 0 && (
                <View style={styles.dropdownContainer}>
                  {searchResults.length > 0 ? (
                    searchResults.map((item, index) => (
                      <TouchableOpacity 
                        key={item.id} 
                        style={[styles.dropdownItem, index < searchResults.length - 1 && styles.dropdownItemBorder]}
                        onPress={() => router.push(`/vocabulary/word/${item.id}`)}
                      >
                        <View>
                          <Text style={styles.dropdownWord}>{item.word}</Text>
                          <Text style={styles.dropdownPronunciation}>{item.pronunciation}</Text>
                        </View>
                        <Text style={styles.dropdownMeaning}>{item.meaning_vi}</Text>
                      </TouchableOpacity>
                    ))
                  ) : (
                    <View style={styles.dropdownEmpty}>
                      <Text style={styles.dropdownEmptyText}>Không tìm thấy từ vựng nào</Text>
                    </View>
                  )}
                </View>
              )}
            </View>

            <TouchableOpacity>
              <Ionicons name="notifications-outline" size={28} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Overlapping Main Grid Card */}
        <View style={styles.gridCardWrapper}>
          <AppCard style={styles.gridCard}>
            <View style={styles.gridContainer}>
              {GRID_ITEMS.map((item) => (
                <TouchableOpacity 
                  key={item.id} 
                  style={styles.gridItem}
                  onPress={() => router.push(item.route as any)}
                  activeOpacity={0.7}
                >
                  <Ionicons name={item.icon as any} size={32} color={item.color} style={styles.gridIcon} />
                  <Text style={styles.gridLabel}>{item.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </AppCard>
        </View>

        <View style={styles.content}>
          {/* Section Header */}
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleWrapper}>
              <View style={styles.sectionTitleIndicator} />
              <Text style={styles.sectionTitle}>Tính năng nổi bật</Text>
            </View>
          </View>

          {/* Bento Box Recommended (Mapped to Core Features) */}
          <View style={styles.bentoContainer}>
            {/* Left Tall Card - Vocabulary */}
            <TouchableOpacity 
              style={[styles.bentoLeft, { backgroundColor: '#E0F8ED' }]}
              activeOpacity={0.9}
              onPress={() => router.push('/(tabs)/vocabulary')}
            >
              <Text style={styles.bentoTitleLeft}>Từ vựng TOEIC</Text>
              <Text style={styles.bentoSubLeft}>Chinh phục 600 từ</Text>
              <Ionicons name="library" size={80} color="#10B981" style={styles.mascotIconLeft} />
            </TouchableOpacity>

            {/* Right Stacked Cards - Listening & Writing */}
            <View style={styles.bentoRightCol}>
              <TouchableOpacity 
                style={[styles.bentoRightItem, { backgroundColor: '#EBF5FF', marginBottom: 12 }]}
                activeOpacity={0.9}
                onPress={() => router.push('/(tabs)/listening')}
              >
                <View style={styles.bentoRightTextCol}>
                  <Text style={styles.bentoTitleRight}>Chép chính tả</Text>
                  <Text style={[styles.bentoSubRight, { color: '#3B82F6' }]}>Luyện Nghe Part 1-4</Text>
                </View>
                <Ionicons name="headset" size={48} color="#3B82F6" style={styles.mascotIconRight} />
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.bentoRightItem, { backgroundColor: '#F0F5FE' }]}
                activeOpacity={0.9}
                onPress={() => router.push('/(tabs)/writing')}
              >
                <View style={styles.bentoRightTextCol}>
                  <Text style={styles.bentoTitleRight}>Viết & Dịch AI</Text>
                  <Text style={[styles.bentoSubRight, { color: '#6366F1' }]}>Nâng cao ngữ pháp</Text>
                </View>
                <Ionicons name="sparkles" size={48} color="#6366F1" style={styles.mascotIconRight} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Bottom Grid (Mapped to Utilities) */}
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleWrapper}>
              <View style={[styles.sectionTitleIndicator, { backgroundColor: '#F59E0B' }]} />
              <Text style={styles.sectionTitle}>Tiện ích học tập</Text>
            </View>
          </View>

          <View style={styles.bottomGrid}>
            {BOTTOM_LIST.map((item) => (
              <TouchableOpacity 
                key={item.id} 
                activeOpacity={0.8}
                onPress={() => router.push(item.route as any)}
                style={{ width: (width - 32 - 12) / 2 }}
              >
                <AppCard style={styles.bottomCard}>
                  <View style={styles.bottomIconBg}>
                    <Text style={styles.bottomEmoji}>{item.icon}</Text>
                  </View>
                  <View style={styles.bottomTextCol}>
                    <Text style={styles.bottomTitle}>{item.title}</Text>
                    <Text style={styles.bottomSub}>{item.subtitle}</Text>
                  </View>
                </AppCard>
              </TouchableOpacity>
            ))}
          </View>

        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  header: {
    backgroundColor: '#60a5fa', // Warm yellow/orange
    paddingHorizontal: 16,
    paddingBottom: 60, // extra padding for overlap
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    height: 44,
    borderRadius: 22,
    marginHorizontal: 16,
    paddingHorizontal: 16,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#374151',
  },
  clearBtn: {
    padding: 4,
  },
  scanBtn: {
    padding: 4,
  },
  dropdownContainer: {
    position: 'absolute',
    top: 50,
    left: 16,
    right: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    zIndex: 100,
    maxHeight: 300,
  },
  dropdownItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  dropdownItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  dropdownWord: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  dropdownPronunciation: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  dropdownMeaning: {
    fontSize: 15,
    fontWeight: '600',
    color: '#10B981',
  },
  dropdownEmpty: {
    padding: 20,
    alignItems: 'center',
  },
  dropdownEmptyText: {
    color: '#64748B',
    fontSize: 14,
  },
  gridCardWrapper: {
    paddingHorizontal: 16,
    marginTop: -40,
    zIndex: 10,
  },
  gridCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 4,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridItem: {
    width: '25%', // 4 columns
    alignItems: 'center',
    marginBottom: 16,
    marginTop: 8,
  },
  gridIcon: {
    marginBottom: 8,
  },
  gridLabel: {
    fontSize: 12,
    color: '#4B5563',
    fontWeight: '500',
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitleWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitleIndicator: {
    width: 4,
    height: 16,
    backgroundColor: '#10B981',
    borderRadius: 2,
    marginRight: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  bentoContainer: {
    flexDirection: 'row',
    height: 180,
    marginBottom: 24,
  },
  bentoLeft: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    marginRight: 12,
    position: 'relative',
    overflow: 'hidden',
  },
  bentoTitleLeft: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  bentoSubLeft: {
    fontSize: 13,
    color: '#059669',
    fontWeight: '600',
  },
  mascotIconLeft: {
    position: 'absolute',
    bottom: -15,
    right: -15,
    opacity: 0.2,
  },
  bentoRightCol: {
    flex: 1.3,
  },
  bentoRightItem: {
    flex: 1,
    borderRadius: 16,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  bentoRightTextCol: {
    flex: 1,
    zIndex: 2,
  },
  bentoTitleRight: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  bentoSubRight: {
    fontSize: 12,
    fontWeight: '600',
  },
  mascotIconRight: {
    position: 'absolute',
    bottom: -10,
    right: -10,
    zIndex: 1,
    opacity: 0.15,
  },
  bottomGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  bottomCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
  },
  bottomIconBg: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  bottomEmoji: {
    fontSize: 20,
  },
  bottomTextCol: {
    flex: 1,
  },
  bottomTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 2,
  },
  bottomSub: {
    fontSize: 11,
    color: '#6B7280',
  }
});
