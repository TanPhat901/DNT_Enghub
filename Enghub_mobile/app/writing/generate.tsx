import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, TextInput } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AiWritingService } from '@/src/features/writing/services/aiWritingService';
import { AiGeneratedTopic, WritingTopic } from '@/src/features/writing/types';
import AppCard from '@/src/core/components/ui/AppCard';
import { showAlert } from '@/src/core/utils/alert';

export default function GenerateTopicScreen() {
  const router = useRouter();
  const [difficulty, setDifficulty] = useState('Medium');
  const [category, setCategory] = useState('Công việc (Business)');
  const [type, setType] = useState('Email');
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedTopic, setGeneratedTopic] = useState<WritingTopic | null>(null);

  const difficulties = ['Easy', 'Medium', 'Hard'];
  const categories = ['Công việc (Business)', 'Đời sống (Daily Life)', 'Du lịch (Travel)', 'Môi trường (Environment)', 'Giáo dục (Education)'];
  const types = ['Email', 'Đoạn văn (Paragraph)', 'Tiểu luận (Essay)', 'Ý kiến cá nhân (Opinion)'];

  const handleGenerate = async () => {
    setIsGenerating(true);
    setGeneratedTopic(null);
    try {
      const topicData = await AiWritingService.generateTopic(difficulty, category, type);
      
      const newTopic: WritingTopic = {
        id: `ai_${Date.now()}`,
        title: topicData.title,
        situation: topicData.situation,
        requirement: topicData.requirement,
        wordCount: topicData.wordCount,
        difficulty: topicData.difficulty,
        category: category,
        suggestedVocabulary: topicData.suggestedVocabulary,
        suggestedStructures: topicData.suggestedStructures,
      };
      
      setGeneratedTopic(newTopic);
    } catch (error: any) {
      showAlert('Lỗi', error.message || 'Không thể tạo đề bài lúc này.');
    } finally {
      setIsGenerating(false);
    }
  };

  const startWriting = () => {
    if (!generatedTopic) return;
    // We could pass the topic to practice.tsx, but for simplicity, we can pass it as a JSON string param
    // or set it in a global store. Since practice.tsx uses mockApi currently, we would need a way to pass custom topics.
    // Let's pass it via router params. We'll need to modify practice.tsx to accept an initial topic from params.
    // For this scope, let's just pass the stringified JSON to practice.
    router.push({
      pathname: '/writing/practice',
      params: { 
        customTopic: JSON.stringify(generatedTopic) 
      }
    });
  };

  return (
    <View style={[styles.container, { paddingTop: Math.max(0, 24) }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.customHeader}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>AI Tạo Đề Bài</Text>
        <View style={{ width: 40 }} />
      </View>
      
      <ScrollView contentContainerStyle={styles.scroll}>
        {!generatedTopic ? (
          <AppCard style={styles.card}>
            <Text style={styles.title}>Cấu hình đề bài</Text>
            
            <Text style={styles.label}>Độ khó</Text>
            <View style={styles.chipRow}>
              {difficulties.map(d => (
                <TouchableOpacity 
                  key={d} 
                  style={[styles.chip, difficulty === d && styles.chipActive]} 
                  onPress={() => setDifficulty(d)}
                >
                  <Text style={[styles.chipText, difficulty === d && styles.chipTextActive]}>{d}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Chủ đề</Text>
            <View style={styles.chipRow}>
              {categories.map(c => (
                <TouchableOpacity 
                  key={c} 
                  style={[styles.chip, category === c && styles.chipActive]} 
                  onPress={() => setCategory(c)}
                >
                  <Text style={[styles.chipText, category === c && styles.chipTextActive]}>{c}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Loại bài</Text>
            <View style={styles.chipRow}>
              {types.map(t => (
                <TouchableOpacity 
                  key={t} 
                  style={[styles.chip, type === t && styles.chipActive]} 
                  onPress={() => setType(t)}
                >
                  <Text style={[styles.chipText, type === t && styles.chipTextActive]}>{t}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity style={styles.generateBtn} onPress={handleGenerate} disabled={isGenerating}>
              {isGenerating ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons name="sparkles" size={20} color="#FFFFFF" />
                  <Text style={styles.generateBtnText}>Tạo đề bài ngay</Text>
                </>
              )}
            </TouchableOpacity>
          </AppCard>
        ) : (
          <View style={styles.resultContainer}>
            <AppCard style={styles.topicCard}>
              <View style={styles.topicHeader}>
                <Text style={styles.topicTitle}>{generatedTopic.title}</Text>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>AI Generated</Text>
                </View>
              </View>
              <Text style={styles.infoText}><Text style={styles.bold}>Tình huống:</Text> {generatedTopic.situation}</Text>
              <Text style={styles.infoText}><Text style={styles.bold}>Yêu cầu:</Text> {generatedTopic.requirement}</Text>
              <Text style={styles.infoText}><Text style={styles.bold}>Số từ:</Text> ~{generatedTopic.wordCount} từ</Text>
            </AppCard>
            
            <View style={styles.actionRow}>
              <TouchableOpacity style={styles.retryBtn} onPress={() => setGeneratedTopic(null)}>
                <Ionicons name="refresh" size={20} color="#64748B" />
                <Text style={styles.retryBtnText}>Tạo lại</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.startBtn} onPress={startWriting}>
                <Ionicons name="pencil" size={20} color="#FFFFFF" />
                <Text style={styles.startBtnText}>Viết bài này</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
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
  card: { padding: 20 },
  title: { fontSize: 20, fontWeight: 'bold', color: '#0F172A', marginBottom: 20 },
  label: { fontSize: 16, fontWeight: 'bold', color: '#334155', marginBottom: 12, marginTop: 8 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  chip: { backgroundColor: '#F1F5F9', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, borderWidth: 1, borderColor: '#E2E8F0' },
  chipActive: { backgroundColor: '#8B5CF6', borderColor: '#8B5CF6' },
  chipText: { color: '#475569', fontWeight: '600', fontSize: 14 },
  chipTextActive: { color: '#FFFFFF' },
  generateBtn: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', backgroundColor: '#8B5CF6', paddingVertical: 16, borderRadius: 16, marginTop: 24, gap: 8 },
  generateBtnText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 18 },
  
  resultContainer: { gap: 20 },
  topicCard: { padding: 20 },
  topicHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  topicTitle: { fontSize: 22, fontWeight: 'bold', color: '#1E293B', flex: 1, marginRight: 12 },
  badge: { backgroundColor: '#F3E8FF', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  badgeText: { fontSize: 12, color: '#9333EA', fontWeight: 'bold' },
  infoText: { fontSize: 16, color: '#334155', marginBottom: 12, lineHeight: 24 },
  bold: { fontWeight: 'bold', color: '#0F172A' },
  
  actionRow: { flexDirection: 'row', gap: 12 },
  retryBtn: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', backgroundColor: '#F1F5F9', paddingVertical: 16, borderRadius: 16, gap: 8 },
  retryBtnText: { color: '#64748B', fontWeight: 'bold', fontSize: 16 },
  startBtn: { flex: 2, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', backgroundColor: '#3B82F6', paddingVertical: 16, borderRadius: 16, gap: 8 },
  startBtnText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 },
});
