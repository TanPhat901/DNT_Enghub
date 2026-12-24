import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { TranslationSentence, AiTranslationEvaluation } from '@/src/features/writing/types';
import { AiWritingService } from '@/src/features/writing/services/aiWritingService';
import AppCard from '@/src/core/components/ui/AppCard';
import { showAlert } from '@/src/core/utils/alert';

export default function TranslateScreen() {
  const { lang } = useLocalSearchParams();
  const router = useRouter();
  const isViToEn = lang === 'vi';

  const [sentences, setSentences] = useState<TranslationSentence[]>([]);
  const [isLoadingSentences, setIsLoadingSentences] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [content, setContent] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [result, setResult] = useState<AiTranslationEvaluation | null>(null);

  const loadSentences = useCallback(async () => {
    try {
      setIsLoadingSentences(true);
      setLoadError(null);
      setCurrentIndex(0);
      setContent('');
      const data = await AiWritingService.generateTranslationSentences(isViToEn ? 'vi' : 'en', 5);
      setSentences(data);
    } catch (e: any) {
      setSentences([]);
      setLoadError(e?.message || 'Không thể tải bộ câu luyện dịch từ máy chủ AI.');
    } finally {
      setIsLoadingSentences(false);
    }
  }, [isViToEn]);

  useEffect(() => {
    loadSentences();
  }, [loadSentences]);

  const currentSentence = sentences[currentIndex];

  const handleSubmit = async () => {
    if (!currentSentence) return;
    if (!content.trim()) {
      showAlert('Lỗi', 'Vui lòng nhập bản dịch của bạn.');
      return;
    }

    setIsEvaluating(true);
    try {
      let evaluation: AiTranslationEvaluation;
      if (isViToEn) {
        evaluation = await AiWritingService.evaluateTranslationViToEn(currentSentence.text, content);
      } else {
        evaluation = await AiWritingService.evaluateTranslationEnToVi(currentSentence.text, content);
      }
      setResult(evaluation);
    } catch (error: any) {
      showAlert('Lỗi', error.message || 'Không thể đánh giá bản dịch lúc này.');
    } finally {
      setIsEvaluating(false);
    }
  };

  const nextSentence = () => {
    if (sentences.length === 0) return;
    setResult(null);
    setContent('');
    if (currentIndex + 1 >= sentences.length) {
      loadSentences();
      return;
    }
    setCurrentIndex((prev) => prev + 1);
  };

  if (result) {
    router.replace({
      pathname: '/writing/evaluation',
      params: { 
        type: 'translation',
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
        <Text style={styles.headerTitle}>{isViToEn ? 'Dịch Việt → Anh' : 'Dịch Anh → Việt'}</Text>
        <View style={{ width: 40 }} />
      </View>
      
      <ScrollView contentContainerStyle={styles.scroll}>
        {isLoadingSentences ? (
          <View style={{ paddingVertical: 60, alignItems: 'center' }}>
            <ActivityIndicator size="large" color="#2563EB" />
            <Text style={{ color: '#64748B', marginTop: 12 }}>Đang tải câu luyện dịch từ máy chủ AI...</Text>
          </View>
        ) : loadError ? (
          <View style={{ paddingVertical: 60, alignItems: 'center' }}>
            <Ionicons name="cloud-offline-outline" size={36} color="#94A3B8" />
            <Text style={{ color: '#475569', textAlign: 'center', marginVertical: 12 }}>{loadError}</Text>
            <TouchableOpacity onPress={loadSentences} style={{ backgroundColor: '#2563EB', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10 }}>
              <Text style={{ color: '#FFFFFF', fontWeight: '600' }}>Thử lại</Text>
            </TouchableOpacity>
          </View>
        ) : !currentSentence ? (
          <View style={{ paddingVertical: 60, alignItems: 'center' }}>
            <Text style={{ color: '#64748B' }}>Chưa có câu luyện dịch nào.</Text>
          </View>
        ) : (
          <>
            <AppCard style={styles.card}>
              <View style={styles.header}>
                <Text style={styles.title}>Câu {currentIndex + 1}/{sentences.length}</Text>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{currentSentence.difficulty}</Text>
                </View>
              </View>
              <Text style={styles.sourceText}>{currentSentence.text}</Text>
            </AppCard>

            <Text style={styles.label}>Bản dịch của bạn:</Text>
            <TextInput
              style={styles.input}
              placeholder={isViToEn ? 'Type your translation here...' : 'Nhập bản dịch của bạn vào đây...'}
              multiline
              textAlignVertical="top"
              value={content}
              onChangeText={setContent}
              editable={!isEvaluating}
            />
          </>
        )}
      </ScrollView>
      
      {currentSentence && !isLoadingSentences && !loadError && (
        <View style={styles.footer}>
          <TouchableOpacity style={styles.skipBtn} onPress={nextSentence} disabled={isEvaluating}>
            <Text style={styles.skipBtnText}>{currentIndex + 1 >= sentences.length ? 'Bộ câu mới' : 'Bỏ qua'}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.submitBtn, (isEvaluating || !content.trim()) && styles.submitBtnDisabled]} 
            onPress={handleSubmit}
            disabled={isEvaluating || !content.trim()}
          >
            {isEvaluating ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
                <Text style={styles.submitBtnText}>Kiểm tra</Text>
              </>
            )}
          </TouchableOpacity>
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
  scroll: { padding: 16 },
  card: { padding: 20, marginBottom: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  title: { fontSize: 16, fontWeight: 'bold', color: '#64748B' },
  badge: { backgroundColor: '#F3F4F6', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  badgeText: { fontSize: 12, color: '#475569', fontWeight: 'bold' },
  sourceText: { fontSize: 20, color: '#1E293B', fontWeight: '600', lineHeight: 28 },
  
  label: { fontSize: 16, fontWeight: 'bold', color: '#1E293B', marginBottom: 8, marginLeft: 4 },
  input: { minHeight: 200, backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, fontSize: 18, color: '#1E293B', borderWidth: 1, borderColor: '#CBD5E1', lineHeight: 26 },
  
  footer: { flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: '#E2E8F0', gap: 12 },
  skipBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, backgroundColor: '#F1F5F9', alignItems: 'center' },
  skipBtnText: { color: '#64748B', fontWeight: 'bold', fontSize: 16 },
  submitBtn: { flex: 2, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', backgroundColor: '#10B981', paddingVertical: 14, borderRadius: 12, gap: 8 },
  submitBtnDisabled: { opacity: 0.7 },
  submitBtnText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 },
});
