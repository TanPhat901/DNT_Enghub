import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { mockTranslationViToEn, mockTranslationEnToVi } from '@/src/features/writing/mockApi';
import { TranslationSentence, AiTranslationEvaluation } from '@/src/features/writing/types';
import { AiWritingService } from '@/src/features/writing/services/aiWritingService';
import AppCard from '@/src/core/components/ui/AppCard';
import { showAlert } from '@/src/core/utils/alert';

export default function TranslateScreen() {
  const { lang } = useLocalSearchParams();
  const router = useRouter();
  const isViToEn = lang === 'vi';
  const sentences = isViToEn ? mockTranslationViToEn : mockTranslationEnToVi;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [content, setContent] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [result, setResult] = useState<AiTranslationEvaluation | null>(null);

  const currentSentence = sentences[currentIndex];

  const handleSubmit = async () => {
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
    setResult(null);
    setContent('');
    setCurrentIndex((prev) => (prev + 1) % sentences.length);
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
          placeholder={isViToEn ? "Type your translation here..." : "Nhập bản dịch của bạn vào đây..."}
          multiline
          textAlignVertical="top"
          value={content}
          onChangeText={setContent}
          editable={!isEvaluating}
        />
      </ScrollView>
      
      <View style={styles.footer}>
        <TouchableOpacity style={styles.skipBtn} onPress={nextSentence} disabled={isEvaluating}>
          <Text style={styles.skipBtnText}>Bỏ qua</Text>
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
