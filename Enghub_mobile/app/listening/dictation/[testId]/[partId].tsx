import React, { useEffect, useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useDictationSession } from '@/src/features/listening/hooks';
import AppButton from '@/src/core/components/ui/AppButton';

// Hooks
import { useAudioPlayer } from '@/src/features/listening/hooks/useAudioPlayer';
import { useDictationLogic } from '@/src/features/listening/hooks/useDictationLogic';
import { useListeningStats } from '@/src/features/listening/hooks/useListeningStats';

// Components
import { AudioPlayer } from '@/src/features/listening/components/AudioPlayer';
import { HintSystem } from '@/src/features/listening/components/HintSystem';
import { DictationBlock } from '@/src/features/listening/components/DictationBlock';
import { ResultGamification } from '@/src/features/listening/components/ResultGamification';
import { AiListeningAnalysis } from '@/src/features/listening/components/AiListeningAnalysis';

export default function DictationScreen() {
  const { testId, partId } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  
  const { session, isLoading: sessionLoading } = useDictationSession(Number(testId), Number(partId));
  const [currentGroupIndex, setCurrentGroupIndex] = useState(0);
  const currentGroup = session?.groups?.[currentGroupIndex];
  
  // Custom Hooks
  const audio = useAudioPlayer();
  const dictation = useDictationLogic(currentGroup);
  const stats = useListeningStats();
  
  // Gamification Result
  const [sessionResult, setSessionResult] = useState<{ xpGained: number; streak: number } | null>(null);

  useEffect(() => {
    const sentences = currentGroup?.sentences || [];
    const audioSentence = sentences.find((s) => !!s.audio_url?.trim());
    if (audioSentence?.audio_url) {
      const startValues = sentences
        .map((s) => s.start_ms)
        .filter((v): v is number => typeof v === 'number' && v >= 0);
      const endValues = sentences
        .map((s) => s.end_ms)
        .filter((v): v is number => typeof v === 'number' && v > 0);
      const startMs = startValues.length > 0 ? Math.min(...startValues) : null;
      const endMs = endValues.length > 0 ? Math.max(...endValues) : null;

      audio.loadAudio(audioSentence.audio_url, { startMs, endMs });
    } else if (currentGroup) {
      audio.loadAudio('');
    }
    dictation.resetDictation();
    setSessionResult(null);
  }, [currentGroupIndex, session]);

  const nextGroup = () => {
    if (session && currentGroupIndex < session.groups.length - 1) {
      setCurrentGroupIndex(prev => prev + 1);
    }
  };

  const prevGroup = () => {
    if (currentGroupIndex > 0) {
      setCurrentGroupIndex(prev => prev - 1);
    }
  };

  const handleCheck = async () => {
    dictation.checkResults();
    
    // Lưu kết quả và tính XP, Streak
    const { gainedXp, newCurrentStreak } = await stats.updateSessionResult(
      dictation.sentencesData.dictationAccuracy,
      dictation.sentencesData.totalCorrectWords,
      dictation.sentencesData.totalTargetWords
    );
    
    setSessionResult({ xpGained: gainedXp, streak: newCurrentStreak });
  };

  const getSentenceLabel = (index: number) => {
    if (session?.part_id === 'part-1' || session?.part_id === 'part-2') {
      return `(${String.fromCharCode(65 + index)}) `; // (A), (B), (C), (D)
    }
    return '';
  };
  
  // Chọn text của câu đầy đủ để truyền cho AI phân tích
  const fullContextText = useMemo(() => {
    if (!currentGroup?.sentences) return '';
    return currentGroup.sentences.map(s => s.text).join(' ');
  }, [currentGroup]);

  if (sessionLoading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#EF4444" />
      </View>
    );
  }

  if (!session || !currentGroup) {
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={styles.errorText}>Không thể tải dữ liệu luyện nghe.</Text>
        <AppButton title="Quay lại" onPress={() => router.back()} style={{ marginTop: 16 }} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={{ flex: 1 }} 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.container, { paddingTop: insets.top }]}>
          <Stack.Screen options={{ headerShown: false }} />
          
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <Ionicons name="close" size={28} color="#FFFFFF" />
            </TouchableOpacity>
            <View style={styles.headerTitleContainer}>
              <Text style={styles.headerTitle}>{session.part_name}</Text>
              <Text style={styles.headerSubtitle}>
                Câu {currentGroup.question_numbers.join(', ')} ({currentGroupIndex + 1}/{session.groups.length})
              </Text>
            </View>
            <View style={styles.statsBadge}>
              <Ionicons name="flame" size={16} color="#F59E0B" />
              <Text style={styles.statsText}>{stats.stats.currentStreak}</Text>
            </View>
          </View>

          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            {/* Instruction */}
            <View style={styles.instructionCard}>
              <Ionicons name="information-circle" size={20} color="#3B82F6" style={{ marginRight: 8 }} />
              <Text style={styles.instructionText}>{session.instruction || 'Nghe audio và đọc kỹ transcript bên dưới.'}</Text>
            </View>

            {/* Audio Player */}
            <AudioPlayer 
              isPlaying={audio.isPlaying}
              isBuffering={audio.isBuffering}
              isReady={audio.isReady}
              error={audio.error}
              position={audio.position}
              duration={audio.duration}
              rate={audio.rate}
              onPlayPause={audio.handlePlayPause}
              onRetry={audio.retryAudio}
              onSeek={audio.seekTo}
              onSkipForward={audio.skipForward}
              onSkipBackward={audio.skipBackward}
              onChangeSpeed={() => audio.changeSpeed(audio.rate === 1 ? 1.25 : audio.rate === 1.25 ? 0.75 : 1)}
            />

            {/* Transcript Section */}
            <View style={styles.transcriptSection}>
              <View style={styles.transcriptHeader}>
                <Text style={styles.sectionTitle}>Điền từ vào chỗ trống</Text>
                <HintSystem 
                  hintLevel={dictation.hintLevel} 
                  onChangeHint={dictation.setHintLevel} 
                  disabled={dictation.showResult}
                />
              </View>

              {/* Dictation Input UI */}
              <DictationBlock 
                sentencesData={dictation.sentencesData.data}
                hintLevel={dictation.hintLevel}
                showResult={dictation.showResult}
                dictationFullAnswer={dictation.dictationFullAnswer}
                onInputChange={dictation.handleInputChange}
                onFullInputChange={dictation.handleFullInputChange}
                getSentenceLabel={getSentenceLabel}
              />

              {/* Action Buttons */}
              <View style={styles.actionRow}>
                <View style={styles.scoreBox}>
                  <Text style={styles.scoreText}>
                    {dictation.sentencesData.totalCorrectWords} / {dictation.sentencesData.totalTargetWords} từ đúng
                  </Text>
                </View>
                <View style={{ flexDirection: 'row' }}>
                  <TouchableOpacity 
                    style={styles.revealBtn} 
                    onPress={dictation.revealNextWord} 
                    disabled={dictation.sentencesData.allAnswersVisible}
                  >
                    <Ionicons name="bulb-outline" size={20} color={dictation.sentencesData.allAnswersVisible ? "#D1D5DB" : "#F59E0B"} />
                  </TouchableOpacity>
                  <AppButton 
                    title={dictation.sentencesData.allAnswersVisible ? "Đã xong" : "Kiểm tra"} 
                    onPress={dictation.sentencesData.allAnswersVisible ? nextGroup : handleCheck} 
                    style={styles.checkBtn}
                    disabled={dictation.sentencesData.allAnswersVisible && currentGroupIndex === session.groups.length - 1}
                  />
                </View>
              </View>

              {/* Gamification & AI */}
              {dictation.showResult && sessionResult && (
                <>
                  <ResultGamification 
                    accuracy={dictation.sentencesData.dictationAccuracy} 
                    xpGained={sessionResult.xpGained} 
                    streak={sessionResult.streak} 
                  />
                  <AiListeningAnalysis sentence={fullContextText} />
                </>
              )}
            </View>
          </ScrollView>

          {/* Navigation Footer */}
          <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
            <AppButton 
              title="Trước" 
              variant="outline" 
              onPress={prevGroup} 
              disabled={currentGroupIndex === 0}
              style={styles.navBtn}
            />
            <AppButton 
              title={currentGroupIndex === session.groups.length - 1 ? 'Hoàn thành' : 'Tiếp theo'} 
              onPress={currentGroupIndex === session.groups.length - 1 ? () => router.back() : nextGroup}
              style={styles.navBtn}
            />
          </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#60a5fa',
  },
  backButton: {
    padding: 8,
    marginLeft: -8,
  },
  headerTitleContainer: {
    alignItems: 'center',
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  statsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },
  statsText: {
    color: '#60a5fa',
    fontWeight: 'bold',
    fontSize: 14,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  instructionCard: {
    flexDirection: 'row',
    backgroundColor: '#EFF6FF',
    padding: 12,
    borderRadius: 12,
    marginBottom: 20,
    alignItems: 'center',
  },
  instructionText: {
    flex: 1,
    color: '#1E3A8A',
    fontSize: 14,
    lineHeight: 20,
  },
  transcriptSection: {
    flex: 1,
  },
  transcriptHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 24,
  },
  scoreBox: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  scoreText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#475569',
  },
  revealBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  checkBtn: {
    minWidth: 120,
  },
  errorText: {
    fontSize: 16,
    color: '#EF4444',
    marginBottom: 16,
  },
  footer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    justifyContent: 'space-between',
  },
  navBtn: {
    flex: 1,
    marginHorizontal: 6,
  }
});
