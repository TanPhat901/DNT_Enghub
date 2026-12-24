import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { WritingTopic, AiWritingEvaluation } from '@/src/features/writing/types';
import { AiWritingService } from '@/src/features/writing/services/aiWritingService';
import AppCard from '@/src/core/components/ui/AppCard';
import { showAlert } from '@/src/core/utils/alert';

export default function PracticeScreen() {
  const { customTopic } = useLocalSearchParams<{ customTopic?: string }>();
  const router = useRouter();
  
  const initialTopic = React.useMemo(() => {
    if (customTopic) {
      try {
        return JSON.parse(customTopic) as WritingTopic;
      } catch (e) {
        console.warn("Failed to parse custom topic", e);
      }
    }
    return null;
  }, [customTopic]);

  const [selectedTopic, setSelectedTopic] = useState<WritingTopic | null>(initialTopic);
  const [topics, setTopics] = useState<WritingTopic[]>([]);
  const [isLoadingTopics, setIsLoadingTopics] = useState(!initialTopic);
  const [topicsError, setTopicsError] = useState<string | null>(null);
  const [content, setContent] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [result, setResult] = useState<AiWritingEvaluation | null>(null);

  const loadTopics = useCallback(async () => {
    try {
      setIsLoadingTopics(true);
      setTopicsError(null);
      const data = await AiWritingService.generateTopics(3);
      setTopics(data);
    } catch (e: any) {
      setTopics([]);
      setTopicsError(e?.message || 'Không thể tải danh sách đề bài từ máy chủ AI.');
    } finally {
      setIsLoadingTopics(false);
    }
  }, []);

  useEffect(() => {
    if (!initialTopic && topics.length === 0) {
      loadTopics();
    }
  }, [initialTopic, loadTopics, topics.length]);

  const wordCount = content.trim().split(/\s+/).filter(w => w.length > 0).length;

  const handleSubmit = async () => {
    if (!selectedTopic) return;
    if (wordCount < 10) {
      showAlert('Lỗi', 'Bài viết quá ngắn. Hãy viết ít nhất 10 từ.');
      return;
    }

    setIsEvaluating(true);
    try {
      const evaluation = await AiWritingService.evaluateWriting(selectedTopic, content);
      
      // Navigate to evaluation screen and pass data via router params or global store
      // Since passing large JSON via router params is tricky in Expo Router, 
      // we'll just show it here in a simple state for now, or you could set it in a store/context.
      setResult(evaluation);
    } catch (error: any) {
      showAlert('Lỗi', error.message || 'Không thể chấm điểm bài viết lúc này.');
    } finally {
      setIsEvaluating(false);
    }
  };

  if (result) {
    // Show evaluation directly for simplicity, or we could redirect
    // But since the task requires `app/writing/evaluation.tsx`, we can pass data.
    // For large data, it's better to stringify it:
    router.replace({
      pathname: '/writing/evaluation',
      params: { 
        type: 'writing',
        data: JSON.stringify(result) 
      }
    });
    return null;
  }

  return (
    <View style={[styles.container, { paddingTop: Math.max(0, 24) }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.customHeader}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Luyện Viết</Text>
        <View style={{ width: 40 }} />
      </View>
      
      {!selectedTopic ? (
        <ScrollView contentContainerStyle={styles.list}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <Text style={[styles.listTitle, { marginBottom: 0 }]}>Chọn một chủ đề</Text>
            <TouchableOpacity onPress={loadTopics} disabled={isLoadingTopics}>
              <Text style={{ color: '#2563EB', fontWeight: '600' }}>Tải đề mới</Text>
            </TouchableOpacity>
          </View>
          {isLoadingTopics ? (
            <View style={{ paddingVertical: 40, alignItems: 'center' }}>
              <ActivityIndicator size="large" color="#2563EB" />
              <Text style={{ color: '#64748B', marginTop: 12 }}>Đang tải đề bài từ máy chủ AI...</Text>
            </View>
          ) : topicsError ? (
            <View style={{ paddingVertical: 40, alignItems: 'center' }}>
              <Ionicons name="cloud-offline-outline" size={36} color="#94A3B8" />
              <Text style={{ color: '#475569', textAlign: 'center', marginVertical: 12 }}>{topicsError}</Text>
              <TouchableOpacity onPress={loadTopics} style={{ backgroundColor: '#2563EB', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10 }}>
                <Text style={{ color: '#FFFFFF', fontWeight: '600' }}>Thử lại</Text>
              </TouchableOpacity>
            </View>
          ) : topics.length === 0 ? (
            <View style={{ paddingVertical: 40, alignItems: 'center' }}>
              <Text style={{ color: '#64748B' }}>Chưa có đề bài nào.</Text>
            </View>
          ) : (
            topics.map(topic => (
              <TouchableOpacity key={topic.id} activeOpacity={0.8} onPress={() => setSelectedTopic(topic)}>
                <AppCard style={styles.topicCard}>
                  <View style={styles.topicHeader}>
                    <Text style={styles.topicTitle}>{topic.title}</Text>
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{topic.difficulty}</Text>
                    </View>
                  </View>
                  <Text style={styles.topicDesc} numberOfLines={2}>{topic.situation}</Text>
                  <Text style={styles.topicReq}>Yêu cầu: {topic.wordCount} từ</Text>
                </AppCard>
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      ) : (
        <View style={styles.editorContainer}>
          <ScrollView style={styles.editorScroll}>
            <View style={styles.topicInfo}>
              <View style={styles.infoHeader}>
                <Text style={styles.infoTitle}>{selectedTopic.title}</Text>
                <TouchableOpacity onPress={() => setSelectedTopic(null)}>
                  <Text style={styles.changeTopicBtn}>Đổi chủ đề</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.infoSituation}><Text style={styles.bold}>Tình huống:</Text> {selectedTopic.situation}</Text>
              <Text style={styles.infoReq}><Text style={styles.bold}>Yêu cầu:</Text> {selectedTopic.requirement}</Text>
              
              {selectedTopic.suggestedVocabulary && (
                <View style={styles.hints}>
                  <Text style={styles.bold}>Từ vựng gợi ý:</Text>
                  <View style={styles.tagsRow}>
                    {selectedTopic.suggestedVocabulary.map(v => (
                      <View key={v} style={styles.tag}><Text style={styles.tagText}>{v}</Text></View>
                    ))}
                  </View>
                </View>
              )}
            </View>

            <TextInput
              style={styles.input}
              placeholder="Viết bài của bạn tại đây..."
              multiline
              textAlignVertical="top"
              value={content}
              onChangeText={setContent}
              editable={!isEvaluating}
            />
          </ScrollView>
          
          <View style={styles.footer}>
            <Text style={[styles.wordCount, wordCount < selectedTopic.wordCount ? styles.wordCountWarning : undefined]}>
              Số từ: {wordCount} / {selectedTopic.wordCount}
            </Text>
            <TouchableOpacity 
              style={[styles.submitBtn, (isEvaluating || wordCount === 0) && styles.submitBtnDisabled]} 
              onPress={handleSubmit}
              disabled={isEvaluating || wordCount === 0}
            >
              {isEvaluating ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons name="send" size={20} color="#FFFFFF" />
                  <Text style={styles.submitBtnText}>Chấm điểm</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  customHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#60a5fa',
  },
  backBtn: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  list: { padding: 16, gap: 12 },
  listTitle: { fontSize: 18, fontWeight: 'bold', color: '#1E293B', marginBottom: 8 },
  topicCard: { padding: 16 },
  topicHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  topicTitle: { fontSize: 16, fontWeight: 'bold', color: '#0F172A', flex: 1, marginRight: 12 },
  badge: { backgroundColor: '#EFF6FF', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  badgeText: { fontSize: 12, color: '#3B82F6', fontWeight: 'bold' },
  topicDesc: { fontSize: 14, color: '#475569', marginBottom: 8 },
  topicReq: { fontSize: 13, color: '#64748B', fontWeight: '600' },
  
  editorContainer: { flex: 1 },
  editorScroll: { padding: 16 },
  topicInfo: { backgroundColor: '#FFFFFF', padding: 16, borderRadius: 16, marginBottom: 16, borderWidth: 1, borderColor: '#E2E8F0' },
  infoHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  infoTitle: { fontSize: 18, fontWeight: 'bold', color: '#1E293B', flex: 1 },
  changeTopicBtn: { color: '#3B82F6', fontWeight: 'bold', fontSize: 14 },
  infoSituation: { fontSize: 15, color: '#334155', marginBottom: 8 },
  infoReq: { fontSize: 15, color: '#334155', marginBottom: 12 },
  bold: { fontWeight: 'bold' },
  hints: { marginTop: 8, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#E2E8F0' },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  tag: { backgroundColor: '#F1F5F9', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  tagText: { color: '#475569', fontSize: 13 },
  
  input: { flex: 1, minHeight: 250, backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, fontSize: 16, color: '#1E293B', borderWidth: 1, borderColor: '#CBD5E1', marginBottom: 32 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: '#E2E8F0' },
  wordCount: { fontSize: 14, fontWeight: 'bold', color: '#10B981' },
  wordCountWarning: { color: '#F59E0B' },
  submitBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#3B82F6', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12, gap: 8 },
  submitBtnDisabled: { opacity: 0.7 },
  submitBtnText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 },
});
