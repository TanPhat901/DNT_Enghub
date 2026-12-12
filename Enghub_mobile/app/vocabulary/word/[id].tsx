import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getVocabulary, VocabularyResponse, learnWord } from '@/src/features/vocabulary/api';
import { isWordSaved, saveWordId, unsaveWordId } from '@/src/features/vocabulary/mockSavedApi';
import { Ionicons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import * as Speech from 'expo-speech';
import AppButton from '@/src/core/components/ui/AppButton';
import { API_BASE_URL } from '@/src/core/api/apiClient';

const getAudioUrl = (url: string) => {
  if (!url) return '';
  let finalUrl = url.trim();
  const baseUrl = API_BASE_URL.replace(/\/enghub$/, '');
  
  if (!finalUrl.startsWith('http://') && !finalUrl.startsWith('https://')) {
    finalUrl = finalUrl.startsWith('/') ? `${baseUrl}${finalUrl}` : `${baseUrl}/${finalUrl}`;
  }
  
  if (finalUrl.includes('localhost') || finalUrl.includes('127.0.0.1')) {
    finalUrl = finalUrl.replace(/http:\/\/(localhost|127\.0\.0\.1)(:\d+)?/, baseUrl);
  }
  
  if (finalUrl.startsWith('http://') && finalUrl.includes('cloudinary.com')) {
    finalUrl = finalUrl.replace('http://', 'https://');
  }
  
  finalUrl = encodeURI(finalUrl);
  console.log('[Audio URL Debug] Original URL:', url);
  console.log('[Audio URL Debug] Final URL:', finalUrl);
  return finalUrl;
};

export default function WordDetailScreen() {
  const { id } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  
  const wordId = Number(id);
  const [word, setWord] = useState<VocabularyResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [isLearned, setIsLearned] = useState(false);

  useEffect(() => {
    fetchWord();
    checkSaved();
    return () => {
      Speech.stop();
    };
  }, [wordId]);

  const fetchWord = async () => {
    try {
      setIsLoading(true);
      const data = await getVocabulary(wordId);
      setWord(data);
      setIsLearned(!!data.progress);
    } catch (error) {
      console.error('Lỗi tải từ vựng', error);
    } finally {
      setIsLoading(false);
    }
  };

  const checkSaved = async () => {
    const saved = await isWordSaved(wordId);
    setIsSaved(saved);
  };

  const toggleSave = async () => {
    if (isSaved) {
      await unsaveWordId(wordId);
      setIsSaved(false);
    } else {
      await saveWordId(wordId);
      setIsSaved(true);
    }
  };

  const markLearned = async () => {
    try {
      await learnWord(wordId);
      setIsLearned(true);
    } catch (error) {
      console.error('Lỗi đánh dấu đã học', error);
    }
  };

  const playSound = async () => {
    if (!word) return;
    if (word.audio_url) {
      try {
        const fullUrl = getAudioUrl(word.audio_url);
        console.log('[Audio URL Debug] Attempting to play:', fullUrl);
        const { sound } = await Audio.Sound.createAsync({ uri: fullUrl });
        await sound.playAsync();
        sound.setOnPlaybackStatusUpdate((status) => {
          if (status.isLoaded && status.didJustFinish) {
            sound.unloadAsync();
          }
        });
      } catch (error) {
        console.log('Audio file unavailable (404), falling back to TTS.');
        Speech.speak(word.word, { language: 'en-US', rate: 0.9 });
      }
    } else {
      Speech.speak(word.word, { language: 'en-US', rate: 0.9 });
    }
  };

  const askAi = () => {
    router.push(`/vocabulary/word/ai-context?wordId=${wordId}`);
  };

  if (isLoading || !word) {
    return (
      <View style={[styles.container, styles.center, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color="#1D4ED8" />
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 24) }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Chi tiết từ vựng</Text>
        <TouchableOpacity style={styles.backBtn} onPress={toggleSave}>
          <Ionicons name={isSaved ? "bookmark" : "bookmark-outline"} size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.wordCard}>
          <View style={styles.wordHeader}>
            <Text style={styles.wordText}>{word.word}</Text>
            <TouchableOpacity onPress={playSound} style={styles.soundBtn}>
              <Ionicons name="volume-high" size={28} color="#1D4ED8" />
            </TouchableOpacity>
          </View>
          
          <View style={styles.metaRow}>
            {word.pronunciation && <Text style={styles.pronunciation}>{word.pronunciation}</Text>}
            {word.part_of_speech && (
              <View style={styles.posBadge}>
                <Text style={styles.posText}>{word.part_of_speech}</Text>
              </View>
            )}
          </View>
          
          <View style={styles.divider} />
          
          <Text style={styles.meaningVi}>{word.meaning_vi}</Text>
          
          {word.meaning_en && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Nghĩa tiếng Anh (Definition)</Text>
              <Text style={styles.sectionText}>{word.meaning_en}</Text>
            </View>
          )}

          {word.example_sentence_en && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Ví dụ (Example)</Text>
              <View style={styles.exampleBox}>
                <Text style={styles.exampleEn}>{word.example_sentence_en}</Text>
                {word.example_sentence_vi && (
                  <Text style={styles.exampleVi}>{word.example_sentence_vi}</Text>
                )}
              </View>
            </View>
          )}
          
          <View style={styles.divider} />
          
          <View style={styles.aiSection}>
            <Text style={styles.sectionTitle}>Trợ lý AI 🤖</Text>
            <TouchableOpacity style={styles.askAiBtn} onPress={askAi}>
              <Ionicons name="sparkles" size={20} color="#FFFFFF" />
              <Text style={styles.askAiBtnText}>Tạo ngữ cảnh thông minh (AI)</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.actions}>
          {isLearned ? (
            <View style={styles.learnedBadge}>
              <Ionicons name="checkmark-circle" size={24} color="#10B981" />
              <Text style={styles.learnedText}>Bạn đã học từ này</Text>
            </View>
          ) : (
            <AppButton 
              title="Đánh dấu đã học" 
              onPress={markLearned} 
              style={styles.learnBtn} 
            />
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9',
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: '#60a5fa',
  },
  backBtn: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  content: {
    padding: 24,
  },
  wordCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 4,
    marginBottom: 24,
  },
  wordHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  wordText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1D4ED8',
  },
  soundBtn: {
    padding: 8,
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  pronunciation: {
    fontSize: 18,
    color: '#64748B',
    fontStyle: 'italic',
  },
  posBadge: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  posText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#475569',
    textTransform: 'uppercase',
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginBottom: 20,
  },
  meaningVi: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 24,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#64748B',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  sectionText: {
    fontSize: 16,
    color: '#334155',
    lineHeight: 24,
  },
  exampleBox: {
    backgroundColor: '#F8FAFC',
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#3B82F6',
  },
  exampleEn: {
    fontSize: 16,
    color: '#0F172A',
    fontStyle: 'italic',
    marginBottom: 8,
  },
  exampleVi: {
    fontSize: 15,
    color: '#64748B',
  },
  actions: {
    alignItems: 'center',
  },
  learnBtn: {
    width: '100%',
    height: 56,
  },
  learnedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 16,
    gap: 8,
    width: '100%',
    justifyContent: 'center',
  },
  learnedText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#065F46',
  },
  aiSection: {
    marginTop: 8,
  },
  askAiBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#8B5CF6',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  askAiBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  }
});
