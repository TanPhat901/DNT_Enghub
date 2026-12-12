import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Animated, Clipboard } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import { getVocabulary, VocabularyResponse } from '@/src/features/vocabulary/api';
import { AiContextService, AiContextSentence, ContextType } from '@/src/features/vocabulary/services/aiContextService';
import { saveToNotebook, removeFromNotebook, isSavedInNotebook } from '@/src/features/vocabulary/services/notebookService';

const getContextIcon = (type: ContextType) => {
  switch (type) {
    case 'conversation': return 'chatbubbles';
    case 'work': return 'briefcase';
    case 'study': return 'school';
    case 'daily': return 'home';
    default: return 'text';
  }
};

const getContextLabel = (type: ContextType) => {
  switch (type) {
    case 'conversation': return 'Hội thoại';
    case 'work': return 'Công việc';
    case 'study': return 'Học tập';
    case 'daily': return 'Đời sống';
    default: return 'Khác';
  }
};

const SkeletonCard = () => {
  const fadeAnim = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(fadeAnim, { toValue: 0.7, duration: 800, useNativeDriver: true }),
        Animated.timing(fadeAnim, { toValue: 0.3, duration: 800, useNativeDriver: true })
      ])
    ).start();
  }, [fadeAnim]);

  return (
    <Animated.View style={[styles.card, { opacity: fadeAnim }]}>
      <View style={styles.skeletonHeader} />
      <View style={styles.skeletonText} />
      <View style={[styles.skeletonText, { width: '80%' }]} />
      <View style={styles.skeletonDivider} />
      <View style={[styles.skeletonText, { width: '60%' }]} />
    </Animated.View>
  );
};

export default function AiContextScreen() {
  const { wordId } = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [word, setWord] = useState<VocabularyResponse | null>(null);
  const [sentences, setSentences] = useState<AiContextSentence[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);
  const [savedStatus, setSavedStatus] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetchWordAndContext();
    return () => {
      Speech.stop();
    };
  }, [wordId]);

  const fetchWordAndContext = async () => {
    setIsLoading(true);
    setError(false);
    try {
      const wordData = await getVocabulary(Number(wordId));
      setWord(wordData);
      await generateContext(wordData.word, wordData.meaning_vi);
    } catch (e) {
      console.error(e);
      setError(true);
      setIsLoading(false);
    }
  };

  const generateContext = async (wordStr: string, meaningVi: string) => {
    setIsLoading(true);
    setError(false);
    try {
      const data = await AiContextService.generateContexts(wordStr, meaningVi);
      setSentences(data);
      
      // Load saved status
      const statuses: Record<string, boolean> = {};
      for (const s of data) {
        statuses[s.id] = await isSavedInNotebook(s.id);
      }
      setSavedStatus(statuses);
    } catch (e) {
      console.error(e);
      setError(true);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleSave = async (sentence: AiContextSentence) => {
    const isSaved = savedStatus[sentence.id];
    if (isSaved) {
      await removeFromNotebook(sentence.id);
      setSavedStatus(prev => ({ ...prev, [sentence.id]: false }));
    } else {
      await saveToNotebook(sentence);
      setSavedStatus(prev => ({ ...prev, [sentence.id]: true }));
    }
  };

  const speak = (text: string) => {
    Speech.speak(text, { language: 'en-US', rate: 0.9 });
  };

  const copyToClipboard = (text: string) => {
    Clipboard.setString(text);
    // Có thể thêm Toast notification ở đây nếu thư viện có sẵn
  };

  const renderHighlight = (fullText: string, highlightWord: string) => {
    if (!highlightWord) return <Text style={styles.enText}>{fullText}</Text>;
    
    // Tìm từ khoá không phân biệt hoa thường
    const regex = new RegExp(`(${highlightWord})`, 'gi');
    const parts = fullText.split(regex);
    
    return (
      <Text style={styles.enText}>
        {parts.map((part, index) => 
          part.toLowerCase() === highlightWord.toLowerCase() ? 
            <Text key={index} style={styles.highlightText}>{part}</Text> : 
            <Text key={index}>{part}</Text>
        )}
      </Text>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 24) }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ngữ cảnh AI: {word?.word}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {error ? (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle" size={48} color="#EF4444" />
            <Text style={styles.errorText}>Không thể tạo ngữ cảnh, vui lòng thử lại.</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={() => word && generateContext(word.word, word.meaning_vi)}>
              <Text style={styles.retryBtnText}>Thử lại</Text>
            </TouchableOpacity>
          </View>
        ) : isLoading ? (
          <>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </>
        ) : (
          sentences.map((sentence) => (
            <View key={sentence.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.typeBadge}>
                  <Ionicons name={getContextIcon(sentence.type)} size={16} color="#8B5CF6" />
                  <Text style={styles.typeText}>{getContextLabel(sentence.type)}</Text>
                </View>
              </View>

              <View style={styles.sentenceBox}>
                {renderHighlight(sentence.en, sentence.wordHighlight)}
                <Text style={styles.viText}>{sentence.vi}</Text>
              </View>

              <View style={styles.explanationBox}>
                <Ionicons name="bulb-outline" size={16} color="#F59E0B" />
                <Text style={styles.explanationText}>{sentence.explanation}</Text>
              </View>

              <View style={styles.actionRow}>
                <TouchableOpacity style={styles.actionBtn} onPress={() => speak(sentence.en)}>
                  <Ionicons name="volume-high" size={20} color="#1D4ED8" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionBtn} onPress={() => copyToClipboard(sentence.en)}>
                  <Ionicons name="copy-outline" size={20} color="#475569" />
                </TouchableOpacity>
                <View style={{ flex: 1 }} />
                <TouchableOpacity style={[styles.actionBtn, savedStatus[sentence.id] && styles.actionBtnActive]} onPress={() => toggleSave(sentence)}>
                  <Ionicons name={savedStatus[sentence.id] ? "bookmark" : "bookmark-outline"} size={20} color={savedStatus[sentence.id] ? "#F59E0B" : "#475569"} />
                  <Text style={[styles.actionBtnText, savedStatus[sentence.id] && { color: '#F59E0B' }]}>Notebook</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}

        {!isLoading && !error && (
          <TouchableOpacity style={styles.regenerateBtn} onPress={() => word && generateContext(word.word, word.meaning_vi)}>
            <Ionicons name="refresh" size={20} color="#FFFFFF" />
            <Text style={styles.regenerateBtnText}>Tạo ngữ cảnh mới</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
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
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#64748B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F3FF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  typeText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#8B5CF6',
  },
  sentenceBox: {
    marginBottom: 16,
  },
  enText: {
    fontSize: 18,
    color: '#0F172A',
    lineHeight: 28,
    marginBottom: 8,
  },
  highlightText: {
    color: '#1D4ED8',
    fontWeight: '900',
    backgroundColor: '#DBEAFE',
  },
  viText: {
    fontSize: 15,
    color: '#64748B',
    lineHeight: 22,
  },
  explanationBox: {
    flexDirection: 'row',
    backgroundColor: '#FEF3C7',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    gap: 8,
  },
  explanationText: {
    flex: 1,
    fontSize: 14,
    color: '#B45309',
    fontStyle: 'italic',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 12,
    gap: 12,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    padding: 8,
    borderRadius: 8,
    gap: 6,
  },
  actionBtnActive: {
    backgroundColor: '#FEF3C7',
  },
  actionBtnText: {
    fontSize: 14,
    color: '#475569',
    fontWeight: 'bold',
  },
  regenerateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#8B5CF6',
    paddingVertical: 16,
    borderRadius: 16,
    marginTop: 8,
    gap: 8,
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  regenerateBtnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  errorBox: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    marginTop: 40,
  },
  errorText: {
    fontSize: 16,
    color: '#475569',
    marginTop: 16,
    marginBottom: 24,
  },
  retryBtn: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  retryBtnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  // Skeleton styles
  skeletonHeader: {
    width: 100,
    height: 28,
    backgroundColor: '#E2E8F0',
    borderRadius: 14,
    marginBottom: 16,
  },
  skeletonText: {
    width: '100%',
    height: 16,
    backgroundColor: '#E2E8F0',
    borderRadius: 8,
    marginBottom: 8,
  },
  skeletonDivider: {
    height: 40,
    width: '100%',
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    marginTop: 12,
    marginBottom: 12,
  }
});
