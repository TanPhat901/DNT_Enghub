import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, TextInput, Platform } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AppCard from '@/src/core/components/ui/AppCard';
import { searchVocabulary, VocabularyWord } from '@/src/features/vocabulary/api';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function SearchVocabularyScreen() {
  const { q } = useLocalSearchParams<{ q: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  
  const [searchQuery, setSearchQuery] = useState(q || '');
  const [results, setResults] = useState<VocabularyWord[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const performSearch = async (query: string) => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    
    setIsSearching(true);
    try {
      const data = await searchVocabulary(query.trim());
      setResults(data);
    } catch (error) {
      console.error('Lỗi tìm kiếm từ vựng:', error);
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  useEffect(() => {
    // Implement debounce if necessary, but for now simple search
    const timer = setTimeout(() => {
      if (searchQuery) {
        performSearch(searchQuery);
      } else {
        setResults([]);
      }
    }, 300); // 300ms debounce
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearchSubmit = () => {
    performSearch(searchQuery);
  };

  const renderItem = ({ item }: { item: VocabularyWord }) => (
    <TouchableOpacity 
      activeOpacity={0.7} 
      onPress={() => router.push(`/vocabulary/word/${item.id}`)}
    >
      <AppCard style={styles.wordCard}>
        <View style={styles.wordHeader}>
          <Text style={styles.wordTitle}>{item.word}</Text>
          <Text style={styles.wordPronunciation}>{item.pronunciation}</Text>
        </View>
        <Text style={styles.wordMeaning}>{item.meaning_vi}</Text>
        <Ionicons name="chevron-forward" size={20} color="#CBD5E1" style={styles.arrowIcon} />
      </AppCard>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      
      {/* Custom Header */}
      <View style={[styles.customHeader, { paddingTop: Math.max(insets.top, 16) + 8 }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="close" size={28} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color="#9CA3AF" style={styles.searchIcon} />
          <TextInput 
            style={styles.searchInput}
            placeholder="Tìm kiếm từ vựng..."
            placeholderTextColor="#9CA3AF"
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearchSubmit}
            returnKeyType="search"
            autoFocus={!q}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearBtn}>
              <Ionicons name="close-circle" size={18} color="#94A3B8" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Content */}
      <View style={styles.content}>
        {isSearching ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#60a5fa" />
            <Text style={{ marginTop: 12, color: '#64748B' }}>Đang tải dữ liệu từ vựng...</Text>
          </View>
        ) : results.length > 0 ? (
          <FlatList
            data={results}
            keyExtractor={item => item.id.toString()}
            renderItem={renderItem}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        ) : searchQuery.trim() ? (
          <View style={styles.center}>
            <Ionicons name="search-outline" size={64} color="#CBD5E1" />
            <Text style={styles.emptyText}>Không tìm thấy từ vựng nào</Text>
            <Text style={styles.emptySubText}>Vui lòng thử lại với từ khóa khác</Text>
          </View>
        ) : (
          <View style={styles.center}>
            <Ionicons name="book-outline" size={64} color="#CBD5E1" />
            <Text style={styles.emptyText}>Nhập từ vựng cần tìm kiếm</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  customHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: '#60a5fa',
  },
  backBtn: {
    padding: 8,
    marginRight: 8,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    height: 44,
    borderRadius: 22,
    paddingHorizontal: 16,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#0F172A',
  },
  clearBtn: {
    padding: 4,
  },
  content: {
    flex: 1,
  },
  listContent: {
    padding: 16,
  },
  wordCard: {
    padding: 16,
    marginBottom: 12,
    position: 'relative',
  },
  wordHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 4,
  },
  wordTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0F172A',
    marginRight: 8,
  },
  wordPronunciation: {
    fontSize: 14,
    color: '#64748B',
  },
  wordMeaning: {
    fontSize: 15,
    color: '#10B981',
    fontWeight: '600',
    marginRight: 24, // space for arrow
  },
  arrowIcon: {
    position: 'absolute',
    right: 16,
    top: '50%',
    marginTop: -10,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#475569',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubText: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
  }
});
