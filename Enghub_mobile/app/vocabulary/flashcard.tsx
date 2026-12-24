import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withTiming, Easing, FadeIn, FadeOut } from 'react-native-reanimated';
import AppButton from '@/src/core/components/ui/AppButton';
import { Ionicons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import * as Speech from 'expo-speech';
import { useWords } from '@/src/features/vocabulary/hooks';
import { VocabularyWord } from '@/src/features/vocabulary/api';
import { API_BASE_URL } from '@/src/core/api/apiClient';
import { AiContextService } from '@/src/features/vocabulary/services/aiContextService';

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
  return finalUrl;
};

export default function FlashcardScreen() {
  const { topicId, mode } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [deck, setDeck] = useState<VocabularyWord[]>([]);
  const [aiContext, setAiContext] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Hook lấy dữ liệu và mutation
  const { words, isLoading, handleLearn: learn, handleReview: review } = useWords(Number(topicId), mode as string);

  useEffect(() => {
    Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
      shouldDuckAndroid: true,
    }).catch((err) => {
      console.warn('Không thể cấu hình Audio mode:', err);
    });
  }, []);

  useEffect(() => {
    if (words.length > 0) {
      setDeck(words);
    }
  }, [words]);

  useEffect(() => {
    return () => {
      Speech.stop();
    };
  }, []);

  // Animation values
  const spin = useSharedValue(0);

  const flipCard = () => {
    spin.value = withTiming(isFlipped ? 0 : 1, {
      duration: 500,
      easing: Easing.inOut(Easing.ease),
    });
    setIsFlipped(!isFlipped);
  };

  const nextWord = () => {
    if (currentIndex < deck.length - 1) {
      // Reset flip instantly
      spin.value = 0;
      setIsFlipped(false);
      setAiContext(null); // Reset AI context
      setCurrentIndex(prev => prev + 1);
    } else {
      router.back(); // Hết thẻ, quay lại
    }
  };

  const handleStillLearning = async () => {
    if (mode === 'review') {
      await review(deck[currentIndex].id, 'AGAIN');
    }
    // Đẩy thẻ xuống cuối bộ bài để học lại
    setDeck(prev => [...prev, prev[currentIndex]]);
    nextWord();
  };

  const handleKnow = async () => {
    if (mode === 'learn') {
      await learn(deck[currentIndex].id);
    } else {
      await review(deck[currentIndex].id, 'GOOD');
    }
    nextWord();
  };

  const playSound = async () => {
    const wordObj = deck[currentIndex];
    if (wordObj.audio_url) {
      try {
        const fullUrl = getAudioUrl(wordObj.audio_url);
        const { sound } = await Audio.Sound.createAsync({ uri: fullUrl });
        await sound.playAsync();
        // Xoá bộ nhớ sau khi phát xong để tránh rò rỉ bộ nhớ
        sound.setOnPlaybackStatusUpdate((status) => {
          if (status.isLoaded && status.didJustFinish) {
            sound.unloadAsync();
          }
        });
      } catch (error) {
        console.log('Audio file unavailable (404), falling back to TTS.');
        Speech.speak(wordObj.word, { language: 'en-US', rate: 0.9 });
      }
    } else {
      // Đọc Text-to-Speech tiếng Anh nếu không có audioUrl
      Speech.speak(wordObj.word, { language: 'en-US', rate: 0.9 });
    }
  };

  const askAi = async () => {
    const wordObj = deck[currentIndex];
    setIsAiLoading(true);
    try {
      const contexts = await AiContextService.generateContexts(wordObj.word, wordObj.meaning_vi);
      if (contexts && contexts.length > 0) {
        const first = contexts[0]; // Chỉ lấy ngữ cảnh đầu tiên (thường là Giao tiếp/Daily)
        setAiContext(`${first.en}\n\n(Nghĩa: ${first.vi})\n\n💡 Lời khuyên: ${first.explanation}`);
      } else {
        setAiContext("Không tìm thấy ngữ cảnh nào phù hợp.");
      }
    } catch (error) {
      console.error(error);
      setAiContext("Lỗi tải ngữ cảnh AI. Vui lòng thử lại sau.");
    } finally {
      setIsAiLoading(false);
    }
  };

  // Animation Styles (Khắc phục lỗi giật trên Android bằng zIndex và opacity)
  const frontAnimatedStyle = useAnimatedStyle(() => {
    const spinVal = interpolate(spin.value, [0, 1], [0, 180]);
    const scaleVal = interpolate(spin.value, [0, 0.5, 1], [1, 0.95, 1]);
    return {
      transform: [
        { perspective: 1200 },
        { rotateY: `${spinVal}deg` },
        { scale: scaleVal }
      ],
      // Ẩn mặt trước khi lật qua 90 độ
      opacity: spin.value < 0.5 ? 1 : 0,
      zIndex: spin.value < 0.5 ? 2 : 1,
      position: 'absolute',
      top: 0, bottom: 0, left: 0, right: 0,
    };
  });

  const backAnimatedStyle = useAnimatedStyle(() => {
    const spinVal = interpolate(spin.value, [0, 1], [180, 360]);
    const scaleVal = interpolate(spin.value, [0, 0.5, 1], [1, 0.95, 1]);
    return {
      transform: [
        { perspective: 1200 },
        { rotateY: `${spinVal}deg` },
        { scale: scaleVal }
      ],
      // Hiện mặt sau khi lật qua 90 độ
      opacity: spin.value >= 0.5 ? 1 : 0,
      zIndex: spin.value >= 0.5 ? 2 : 1,
      position: 'absolute',
      top: 0, bottom: 0, left: 0, right: 0,
    };
  });

  if (isLoading) {
    return <ActivityIndicator size="large" color="#1D4ED8" style={styles.center} />;
  }

  if (deck.length === 0 && !isLoading) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyText}>Không có thẻ nào để học lúc này!</Text>
        <AppButton title="Quay lại" onPress={() => router.back()} style={{ marginTop: 20 }} />
      </View>
    );
  }

  if (deck.length === 0) return null;

  const currentWord = deck[currentIndex];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      
      {/* Custom Header */}
      <View style={styles.customHeader}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="close" size={28} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.progressText}>
          {currentIndex + 1} / {deck.length}
        </Text>
        <View style={{ width: 28 }} />
      </View>

      <View style={styles.cardContainer}>
        {/* Mặt trước */}
        <Animated.View style={[styles.card, frontAnimatedStyle]}>
          <TouchableOpacity style={styles.cardTouchable} activeOpacity={0.9} onPress={flipCard}>
            <Text style={styles.wordTitle}>{currentWord.word}</Text>
            <Text style={styles.flipHint}>Chạm để lật</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Mặt sau */}
        <Animated.View style={[styles.card, styles.cardBack, backAnimatedStyle]}>
          <TouchableOpacity style={styles.cardTouchable} activeOpacity={0.9} onPress={flipCard}>
            <View style={styles.backHeader}>
              <Text style={styles.wordTitleSmall}>{currentWord.word}</Text>
              <TouchableOpacity onPress={playSound}>
                <Ionicons name="volume-high" size={28} color="#1D4ED8" />
              </TouchableOpacity>
            </View>
            <Text style={styles.pronunciation}>{currentWord.pronunciation}</Text>
            <View style={styles.divider} />
            <Text style={styles.meaning}>{currentWord.meaning_vi}</Text>
            
            <View style={styles.exampleContainer}>
              <Text style={styles.example}>{currentWord.example_sentence_en}</Text>
              {currentWord.example_sentence_vi && (
                <Text style={styles.exampleVi}>{currentWord.example_sentence_vi}</Text>
              )}
            </View>

            <View style={styles.divider} />
            
            {/* AI Context In Flashcard */}
            {aiContext ? (
              <View style={styles.aiResultBox}>
                <Text style={styles.aiContextText}>{aiContext}</Text>
              </View>
            ) : isAiLoading ? (
              <View style={styles.aiLoadingBox}>
                <ActivityIndicator size="small" color="#8B5CF6" />
                <Text style={styles.aiLoadingText}>AI đang phân tích ngữ cảnh...</Text>
              </View>
            ) : (
              <TouchableOpacity style={styles.askAiBtn} onPress={askAi}>
                <Ionicons name="sparkles" size={18} color="#8B5CF6" />
                <Text style={styles.askAiBtnText}>Giải thích cách dùng bằng AI</Text>
              </TouchableOpacity>
            )}

          </TouchableOpacity>
        </Animated.View>
      </View>

      {/* Hành động (chỉ hiện khi lật mặt sau) */}
      {isFlipped && (
        <Animated.View entering={FadeIn.duration(400).delay(150)} exiting={FadeOut.duration(200)} style={styles.actionContainer}>
          <View style={styles.quizletActionRow}>
            <TouchableOpacity style={styles.quizletBtnRed} onPress={handleStillLearning}>
              <View style={styles.iconCircleRed}>
                <Ionicons name="close" size={28} color="#EF4444" />
              </View>
              <Text style={styles.quizletBtnTextRed}>Chưa thuộc</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.quizletBtnGreen} onPress={handleKnow}>
              <View style={styles.iconCircleGreen}>
                <Ionicons name="checkmark" size={28} color="#10B981" />
              </View>
              <Text style={styles.quizletBtnTextGreen}>Đã thuộc</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  customHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#60a5fa',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    marginBottom: -20,
    paddingBottom: 36,
  },
  backButton: {
    padding: 4,
  },
  progressText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  cardContainer: {
    flex: 1,
    position: 'relative',
    marginBottom: 24,
    paddingHorizontal: 24,
    marginTop: 20,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 32,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.12,
    shadowRadius: 32,
    elevation: 12,
  },
  cardBack: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  cardTouchable: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  wordTitle: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#1D4ED8',
  },
  flipHint: {
    position: 'absolute',
    bottom: 32,
    fontSize: 14,
    color: '#94A3B8',
  },
  backHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  wordTitleSmall: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1D4ED8',
    marginRight: 12,
  },
  pronunciation: {
    fontSize: 18,
    color: '#64748B',
    fontStyle: 'italic',
    marginBottom: 16,
  },
  divider: {
    height: 1,
    width: '100%',
    backgroundColor: '#E2E8F0',
    marginBottom: 20,
  },
  meaning: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
    marginBottom: 16,
  },
  exampleContainer: {
    backgroundColor: '#F1F5F9',
    padding: 12,
    borderRadius: 12,
    width: '100%',
    marginBottom: 16,
  },
  example: {
    fontSize: 16,
    color: '#0F172A',
    textAlign: 'center',
    lineHeight: 24,
    fontStyle: 'italic',
    marginBottom: 6,
  },
  exampleVi: {
    fontSize: 15,
    color: '#64748B',
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 18,
    color: '#64748B',
  },
  actionContainer: {
    height: 100,
    justifyContent: 'center',
    paddingBottom: 20,
    marginTop: 10,
    paddingHorizontal: 24,
  },
  quizletActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
  },
  quizletBtnRed: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#FCA5A5',
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: 'center',
    shadowColor: '#EF4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  quizletBtnGreen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#6EE7B7',
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: 'center',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  iconCircleRed: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FEF2F2',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  iconCircleGreen: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F0FDF4',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  quizletBtnTextRed: {
    color: '#DC2626',
    fontWeight: 'bold',
    fontSize: 15,
  },
  quizletBtnTextGreen: {
    color: '#059669',
    fontWeight: 'bold',
    fontSize: 15,
  },
  askAiBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3E8FF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 6,
  },
  askAiBtnText: {
    color: '#7C3AED',
    fontWeight: 'bold',
    fontSize: 14,
  },
  aiLoadingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
  },
  aiLoadingText: {
    color: '#8B5CF6',
    fontSize: 14,
    fontStyle: 'italic',
  },
  aiResultBox: {
    backgroundColor: '#F5F3FF',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#DDD6FE',
    width: '100%',
  },
  aiContextText: {
    color: '#4C1D95',
    fontSize: 13,
    lineHeight: 20,
  }
});
