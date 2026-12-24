import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { getAttemptHistory } from '@/src/features/auth/api';
import { Ionicons } from '@expo/vector-icons';

export default function HistoryScreen() {
  const router = useRouter();
  const [history, setHistory] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const fetchHistory = async (p = 0) => {
    try {
      if (p === 0) setIsLoading(true);
      const res = await getAttemptHistory(p, 20);
      const content = res.content || [];
      if (p === 0) {
        setHistory(content);
      } else {
        setHistory(prev => [...prev, ...content]);
      }
      setHasMore(!res.last);
    } catch (error) {
      console.error('Lỗi tải lịch sử:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory(0);
  }, []);

  const loadMore = () => {
    if (!isLoading && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchHistory(nextPage);
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  const getModeLabel = (mode: string) => {
    switch (mode) {
      case 'FULL_TEST': return 'Thi thử';
      case 'PRACTICE': return 'Luyện tập';
      case 'DICTATION': return 'Nghe chép';
      default: return mode;
    }
  };

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.historyCard}>
      <View style={styles.cardHeader}>
        <Text style={styles.testTitle}>{item.test_title}</Text>
        <View style={styles.modeBadge}>
          <Text style={styles.modeText}>{getModeLabel(item.mode)}</Text>
        </View>
      </View>
      
      <View style={styles.cardBody}>
        <View style={styles.statCol}>
          <Text style={styles.statLabel}>Điểm số</Text>
          <Text style={styles.statValue}>{item.total_score || 0}</Text>
        </View>
        <View style={styles.statCol}>
          <Text style={styles.statLabel}>Số câu đúng</Text>
          <Text style={[styles.statValue, { color: '#10B981' }]}>
            {item.correct_count || 0}/{item.total_questions || 0}
          </Text>
        </View>
        <View style={styles.statCol}>
          <Text style={styles.statLabel}>Thời gian làm</Text>
          <Text style={styles.statValue}>{(item.duration_seconds / 60).toFixed(1)} phút</Text>
        </View>
      </View>

      <View style={styles.cardFooter}>
        <Ionicons name="time-outline" size={14} color="#94A3B8" />
        <Text style={styles.dateText}>Nộp bài: {formatDate(item.submitted_at)}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Tiến độ học tập</Text>
        <View style={{ width: 24 }} />
      </View>

      {isLoading && page === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#1D4ED8" />
        </View>
      ) : history.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="document-text-outline" size={64} color="#CBD5E1" />
          <Text style={styles.emptyText}>Bạn chưa làm bài test nào.</Text>
        </View>
      ) : (
        <FlatList
          data={history}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={isLoading && page > 0 ? <ActivityIndicator style={{ margin: 16 }} /> : undefined}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 56,
    paddingBottom: 16,
    backgroundColor: '#60a5fa',
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    color: '#64748B',
  },
  listContent: {
    padding: 16,
  },
  historyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  testTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F172A',
    marginRight: 8,
  },
  modeBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  modeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#3B82F6',
  },
  cardBody: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
  },
  statCol: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 12,
  },
  dateText: {
    fontSize: 13,
    color: '#94A3B8',
    marginLeft: 6,
  },
});
