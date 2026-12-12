import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getNotebookSentences, removeFromNotebook } from '@/src/features/vocabulary/services/notebookService';
import { AiContextSentence } from '@/src/features/vocabulary/services/aiContextService';
import { showConfirm } from '@/src/core/utils/alert';

const TYPE_CONFIG = {
  conversation: { icon: 'chatbubbles', color: '#10B981', label: 'Giao tiếp' },
  work: { icon: 'briefcase', color: '#3B82F6', label: 'Công sở' },
  study: { icon: 'school', color: '#8B5CF6', label: 'Học thuật' },
  daily: { icon: 'home', color: '#F59E0B', label: 'Hàng ngày' },
};

export default function NotebookScreen() {
  const router = useRouter();
  const [sentences, setSentences] = useState<AiContextSentence[]>([]);

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    const data = await getNotebookSentences();
    setSentences(data.reverse()); // Show newest first
  };

  const handleRemove = (id: string) => {
    showConfirm(
      'Xóa khỏi Sổ tay',
      'Bạn có chắc chắn muốn xóa ngữ cảnh này?',
      async () => {
        await removeFromNotebook(id);
        loadData();
      },
      'Xóa',
      'Hủy',
      true
    );
  };

  const renderItem = ({ item }: { item: AiContextSentence }) => {
    const config = TYPE_CONFIG[item.type] || TYPE_CONFIG.daily;

    // Highlight the word in the sentence
    const highlightWord = (sentence: string, word: string) => {
      if (!word) return <Text style={styles.enText}>{sentence}</Text>;
      const parts = sentence.split(new RegExp(`(${word})`, 'gi'));
      return (
        <Text style={styles.enText}>
          {parts.map((part, index) => 
            part.toLowerCase() === word.toLowerCase() ? (
              <Text key={index} style={[styles.highlightText, { color: config.color }]}>{part}</Text>
            ) : (
              <Text key={index}>{part}</Text>
            )
          )}
        </Text>
      );
    };

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={[styles.typeBadge, { backgroundColor: config.color + '15' }]}>
            <Ionicons name={config.icon as any} size={14} color={config.color} style={{ marginRight: 4 }} />
            <Text style={[styles.typeText, { color: config.color }]}>{config.label}</Text>
          </View>
          <TouchableOpacity onPress={() => handleRemove(item.id)} style={styles.deleteButton}>
            <Ionicons name="trash-outline" size={20} color="#EF4444" />
          </TouchableOpacity>
        </View>

        <View style={styles.contentContainer}>
          {highlightWord(item.en, item.wordHighlight)}
          <Text style={styles.viText}>{item.vi}</Text>
          
          <View style={styles.explanationBox}>
            <Ionicons name="information-circle" size={16} color="#64748B" />
            <Text style={styles.explanationText}>{item.explanation}</Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#0F172A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Sổ tay AI</Text>
        <View style={{ width: 40 }} />
      </View>

      <FlatList
        data={sentences}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="book-outline" size={64} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>Sổ tay trống</Text>
            <Text style={styles.emptyDesc}>Hãy quét ảnh hoặc tra từ và lưu lại các ngữ cảnh hay vào đây nhé!</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  listContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  typeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  deleteButton: {
    padding: 4,
  },
  contentContainer: {
    gap: 8,
  },
  enText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
    lineHeight: 24,
  },
  highlightText: {
    fontWeight: 'bold',
  },
  viText: {
    fontSize: 15,
    color: '#475569',
    lineHeight: 22,
  },
  explanationBox: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 12,
    marginTop: 8,
    gap: 8,
    alignItems: 'flex-start',
  },
  explanationText: {
    flex: 1,
    fontSize: 13,
    color: '#64748B',
    lineHeight: 18,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 100,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#475569',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyDesc: {
    fontSize: 14,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 20,
  }
});
