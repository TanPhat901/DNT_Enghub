import React, { useState, useMemo, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, Switch, NativeSyntheticEvent, NativeScrollEvent } from 'react-native';
import { useLocalSearchParams, Stack, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useReadingDetail } from '@/src/features/reading/hooks';

// Components
import { ReadingPassage } from '@/src/features/reading/components/ReadingPassage';
import { ReadingProgressStats } from '@/src/features/reading/components/ReadingProgressStats';
import { SpeedReadingController } from '@/src/features/reading/components/SpeedReadingController';
import { AiReadingExplainerModal } from '@/src/features/reading/components/AiReadingExplainerModal';
import { WordExplainerModal } from '@/src/features/reading/components/WordExplainerModal';

// Hooks
import { useSpeedReading } from '@/src/features/reading/hooks/useSpeedReading';
import { useReadingProgress } from '@/src/features/reading/hooks/useReadingProgress';
import { useAiReading } from '@/src/features/reading/hooks/useAiReading';
import { useWordExplainer } from '@/src/features/reading/hooks/useWordExplainer';

export default function ReadingDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  
  const { lesson, isLoading } = useReadingDetail(Number(id));
  
  const [fontSize, setFontSize] = useState<number>(18);
  const [activeTab, setActiveTab] = useState<'READING' | 'VOCAB'>('READING');
  const [showTranslation, setShowTranslation] = useState<boolean>(true);
  
  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  // Parsing logic
  const parseBlocks = (en: string, vi?: string) => {
    if (!vi) return [{ en, vi: '' }];
    const splitRegex = /\n+/; 
    const enBlocks = en.split(splitRegex).filter(t => t.trim().length > 0);
    const viBlocks = vi.split(splitRegex).filter(t => t.trim().length > 0);
    
    if (enBlocks.length > 1 && enBlocks.length === viBlocks.length) {
      return enBlocks.map((text, i) => ({ en: text, vi: viBlocks[i] }));
    }
    
    const sentenceRegex = /(?<=[.?!])\s+(?=[A-Z])/;
    const enSentences = en.split(sentenceRegex).filter(t => t.trim().length > 0);
    const viSentences = vi.split(sentenceRegex).filter(t => t.trim().length > 0);
    
    if (enSentences.length > 1 && enSentences.length === viSentences.length) {
      return enSentences.map((text, i) => ({ en: text, vi: viSentences[i] }));
    }
    return [{ en, vi }];
  };

  const parsedData = useMemo(() => {
    if (!lesson?.passages) return { passagesData: [], totalWords: 0, totalSentences: 0 };
    let totalWords = 0;
    let totalSentences = 0;
    
    const passagesData = lesson.passages.map(passage => {
      const blocks = parseBlocks(passage.content_en, passage.content_vi);
      const sentenceStartIndex = totalSentences;
      
      blocks.forEach(b => {
        totalWords += (b.en.match(/\S+/g) || []).length;
        totalSentences += 1;
      });
      
      return {
        ...passage,
        blocks,
        sentenceStartIndex
      };
    });
    
    return { passagesData, totalWords, totalSentences };
  }, [lesson]);

  // Custom Hooks
  const aiReading = useAiReading();
  const wordExplainer = useWordExplainer();
  const readingProgress = useReadingProgress(parsedData.totalWords);
  const speedReading = useSpeedReading(parsedData.totalSentences);

  const toggleFontSize = () => setFontSize(prev => prev >= 24 ? 16 : prev + 2);

  // Xử lý Scroll
  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
    readingProgress.updateScrollProgress(contentOffset.y, contentSize.height, layoutMeasurement.height);
  };

  // Logic Speed Reading auto advance
  useEffect(() => {
    if (speedReading.isPlaying && speedReading.isSpeedReadingActive) {
      if (speedReading.currentSentenceIndex >= parsedData.totalSentences) {
        speedReading.handlePlayPause(); // Dừng khi hết
        return;
      }
      
      // Tìm độ dài của câu hiện tại
      let currentSentenceText = '';
      for (const p of parsedData.passagesData) {
        const localIndex = speedReading.currentSentenceIndex - p.sentenceStartIndex;
        if (localIndex >= 0 && localIndex < p.blocks.length) {
          currentSentenceText = p.blocks[localIndex].en;
          break;
        }
      }

      const duration = speedReading.calculateDuration(currentSentenceText, speedReading.wpm);
      
      const timer = setTimeout(() => {
        speedReading.setCurrentSentenceIndex(prev => prev + 1);
        // Có thể thêm logic gọi scrollViewRef.current?.scrollTo({y: ...}) ở đây nếu cần
      }, duration);
      
      return () => clearTimeout(timer);
    }
  }, [speedReading.isPlaying, speedReading.currentSentenceIndex, speedReading.wpm, speedReading.isSpeedReadingActive]);

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#1D4ED8" />
      </View>
    );
  }

  if (!lesson) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Không tìm thấy bài đọc</Text>
      </View>
    );
  }

  return (
    <View style={[styles.mainContainer, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      
      {/* Header */}
      <View style={styles.customHeader}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.customHeaderTitle}>Đọc & Phân Tích AI</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity 
            onPress={speedReading.toggleSpeedReading} 
            style={[styles.headerAction, speedReading.isSpeedReadingActive && styles.activeActionBtn]}
          >
            <Ionicons name="flash-outline" size={22} color={speedReading.isSpeedReadingActive ? "#1D4ED8" : "#64748B"} />
          </TouchableOpacity>
          <TouchableOpacity onPress={toggleFontSize} style={styles.headerAction}>
            <Ionicons name="text-outline" size={24} color="#F59E0B" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Progress Header */}
      <ReadingProgressStats 
        progressPercent={readingProgress.progressPercent}
        timeSpentStr={readingProgress.timeSpentStr}
        currentWpm={readingProgress.currentWpm}
        etaStr={readingProgress.etaStr}
      />

      <View style={styles.topTabs}>
        <TouchableOpacity style={[styles.topTab, activeTab === 'READING' && styles.topTabActive]} onPress={() => setActiveTab('READING')}>
          <Text style={[styles.topTabText, activeTab === 'READING' && styles.topTabTextActive]}>Bài Đọc</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.topTab, activeTab === 'VOCAB' && styles.topTabActive]} onPress={() => setActiveTab('VOCAB')}>
          <Text style={[styles.topTabText, activeTab === 'VOCAB' && styles.topTabTextActive]}>Từ Vựng</Text>
        </TouchableOpacity>
      </View>

      <ScrollView 
        ref={scrollViewRef}
        style={styles.container} 
        contentContainerStyle={styles.contentContainer}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        <View style={styles.lessonInfo}>
          <Text style={styles.titleEn}>{lesson.title}</Text>
          <Text style={styles.titleVi}>{lesson.title_vi}</Text>
        </View>
        
        <View style={styles.divider} />

        {activeTab === 'READING' && (
          <View style={styles.toggleRow}>
            <Text style={styles.toggleLabel}>Hiện bản dịch Tiếng Việt</Text>
            <Switch
              value={showTranslation}
              onValueChange={setShowTranslation}
              trackColor={{ false: '#CBD5E1', true: '#93C5FD' }}
              thumbColor={showTranslation ? '#1D4ED8' : '#F8FAFC'}
            />
          </View>
        )}
        
        {activeTab === 'READING' ? (
          <View>
            {parsedData.passagesData.map((passage, index) => (
              <View key={passage.id || index}>
                {passage.title && <Text style={styles.passageTitle}>{passage.title}</Text>}
                <ReadingPassage
                  blocks={passage.blocks}
                  fontSize={fontSize}
                  showTranslation={!speedReading.isSpeedReadingActive && showTranslation} // Ẩn dịch nếu bật Speed Reading
                  onWordPress={(word) => wordExplainer.explainWord(word, passage.content_en)}
                  onSentenceAiPress={aiReading.analyzeSentence}
                  speedReadingActive={speedReading.isSpeedReadingActive}
                  currentActiveSentenceIndex={speedReading.currentSentenceIndex}
                  globalStartIndex={passage.sentenceStartIndex}
                />
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.vocabContainer}>
            {lesson.vocabulary_hints?.map((hint) => (
              <View key={hint.id} style={styles.vocabCard}>
                <View style={styles.vocabHeader}>
                  <Text style={styles.vocabWord}>{hint.word}</Text>
                  {hint.part_of_speech && <Text style={styles.vocabPos}>({hint.part_of_speech})</Text>}
                </View>
                <Text style={styles.vocabMeaning}>{hint.meaning_vi}</Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Speed Reading Floating Controller */}
      {speedReading.isSpeedReadingActive && (
        <SpeedReadingController 
          isPlaying={speedReading.isPlaying}
          onPlayPause={speedReading.handlePlayPause}
          wpm={speedReading.wpm}
          onWpmChange={speedReading.setWpm}
        />
      )}

      {/* Modals */}
      <AiReadingExplainerModal 
        visible={aiReading.isExplainerVisible}
        onClose={aiReading.closeExplainer}
        isAnalyzing={aiReading.isAnalyzing}
        analysisData={aiReading.analysisData}
        sentence={aiReading.selectedSentence}
      />

      <WordExplainerModal 
        visible={wordExplainer.isWordModalVisible}
        onClose={wordExplainer.closeWordModal}
        isLoading={wordExplainer.isLoadingWord}
        wordData={wordExplainer.wordData}
        onPlayPronunciation={wordExplainer.playPronunciation}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: '#FFFFFF' },
  customHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 16, backgroundColor: '#60a5fa',
  },
  backButton: { padding: 4 },
  customHeaderTitle: { fontSize: 18, fontWeight: 'bold', color: '#FFFFFF' },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerAction: { padding: 8, borderRadius: 8, backgroundColor: '#FFFFFF' },
  activeActionBtn: { backgroundColor: '#EFF6FF' },
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  contentContainer: { padding: 24, paddingBottom: 100 }, // Tránh che Controller
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8FAFC' },
  errorText: { fontSize: 16, color: '#EF4444' },
  titleEn: { fontSize: 26, fontWeight: 'bold', color: '#0F172A', marginBottom: 8 },
  titleVi: { fontSize: 16, color: '#64748B', marginBottom: 8 },
  divider: { height: 1, backgroundColor: '#E2E8F0', marginBottom: 24 },
  topTabs: { flexDirection: 'row', backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#E2E8F0' },
  topTab: { flex: 1, paddingVertical: 16, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  topTabActive: { borderBottomColor: '#1D4ED8' },
  topTabText: { fontSize: 16, fontWeight: '600', color: '#64748B' },
  topTabTextActive: { color: '#1D4ED8' },
  lessonInfo: { marginBottom: 16 },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, backgroundColor: '#EFF6FF', padding: 12, borderRadius: 8 },
  toggleLabel: { fontSize: 15, fontWeight: '500', color: '#1E293B' },
  passageTitle: { fontSize: 20, fontWeight: 'bold', color: '#1D4ED8', marginBottom: 16 },
  vocabContainer: { paddingTop: 8 },
  vocabCard: { backgroundColor: '#FFFFFF', padding: 16, borderRadius: 12, marginBottom: 12, borderWidth: 1, borderColor: '#E2E8F0' },
  vocabHeader: { flexDirection: 'row', alignItems: 'baseline', marginBottom: 4 },
  vocabWord: { fontSize: 18, fontWeight: 'bold', color: '#0F172A', marginRight: 8 },
  vocabPos: { fontSize: 14, color: '#64748B', fontStyle: 'italic' },
  vocabMeaning: { fontSize: 16, color: '#334155' },
});
