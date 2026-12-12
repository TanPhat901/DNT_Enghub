import React from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity, ScrollView } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { VocabularyWord } from '@/src/features/vocabulary/api';
import AppCard from '@/src/core/components/ui/AppCard';
import AppButton from '@/src/core/components/ui/AppButton';
import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import { Audio } from 'expo-av';
import { useWords } from '@/src/features/vocabulary/hooks';
import { getSavedWordIds } from '@/src/features/vocabulary/mockSavedApi';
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
  return finalUrl;
};

export default function TopicDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  
  const { words, learnedWordIds, isLoading } = useWords(Number(id));
  const [savedIds, setSavedIds] = React.useState<number[]>([]);

  useFocusEffect(
    React.useCallback(() => {
      getSavedWordIds().then(setSavedIds);
    }, [])
  );

  React.useEffect(() => {
    return () => {
      Speech.stop();
    };
  }, []);

  const startLearning = () => {
    router.push({
      pathname: '/vocabulary/flashcard',
      params: { 
        topicId: id,
        mode: 'learn'
      }
    });
  };

  const startBlastGame = () => {
    router.push({
      pathname: '/vocabulary/blast',
      params: { topicId: id }
    });
  };


  const renderWord = ({ item }: { item: VocabularyWord }) => {
    const isLearned = learnedWordIds.has(item.id);
    const isSaved = savedIds.includes(item.id);
    
    return (
      <TouchableOpacity 
        activeOpacity={0.8}
        onPress={() => router.push(`/vocabulary/word/${item.id}`)}
      >
        <AppCard style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
              <View>
                <Text style={styles.word}>{item.word}</Text>
                <Text style={styles.pronunciation}>{item.pronunciation}</Text>
              </View>
              {isLearned && (
                <View style={styles.learnedBadge}>
                  <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                </View>
              )}
              {isSaved && (
                <View style={styles.savedBadge}>
                  <Ionicons name="bookmark" size={20} color="#F59E0B" />
                </View>
              )}
            </View>
          <TouchableOpacity
          style={styles.audioBtn}
          onPress={async () => {
            if (item.audio_url) {
               try {
                 const fullUrl = getAudioUrl(item.audio_url);
                 const { sound } = await Audio.Sound.createAsync({ uri: fullUrl });
                 await sound.playAsync();
                 sound.setOnPlaybackStatusUpdate((status) => {
                   if (status.isLoaded && status.didJustFinish) {
                     sound.unloadAsync();
                   }
                 });
               } catch (error) {
                 console.log('Audio file unavailable (404), falling back to TTS.');
                 Speech.speak(item.word, { language: 'en-US', rate: 0.9 });
               }
            } else {
               Speech.speak(item.word, { language: 'en-US', rate: 0.9 });
            }
          }}
        >
          <Ionicons name="volume-medium" size={24} color="#1D4ED8" />
        </TouchableOpacity>
      </View>
      <View style={styles.divider} />
      <Text style={styles.meaning}>{item.meaning_vi}</Text>
      <Text style={styles.example}>{item.example_sentence_en}</Text>
        </AppCard>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      
      {/* Custom Header */}
      <View style={styles.customHeader}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.customHeaderTitle}>Danh sách từ vựng</Text>
        <View style={{ width: 24 }} />
      </View>

      {isLoading ? (
        <ActivityIndicator size="large" color="#1D4ED8" style={{ marginTop: 40 }} />
      ) : (
        <>
          <FlatList
            data={words}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderWord}
            contentContainerStyle={styles.list}
            ListHeaderComponent={
              <View style={styles.header}>
                <View style={styles.studyModesContainer}>
                  <Text style={styles.studyModesTitle}>Chế độ học</Text>
                  <View style={styles.studyModesRow}>
                    <TouchableOpacity style={styles.modeCardFlashcard} onPress={startLearning}>
                      <Ionicons name="albums" size={32} color="#1D4ED8" />
                      <Text style={styles.modeCardTextFlashcard}>Flashcard</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity style={styles.modeCardBlast} onPress={startBlastGame}>
                      <Ionicons name="rocket" size={32} color="#9333EA" />
                      <Text style={styles.modeCardTextBlast}>Blast</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.wordListHeader}>
                  <Text style={styles.headerTitle}>{words.length} Từ vựng</Text>
                </View>
              </View>
            }
          />
        </>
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
  },
  backButton: {
    padding: 4,
  },
  customHeaderTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  header: {
    marginBottom: 8,
  },
  wordListHeader: {
    marginTop: 24,
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  list: {
    padding: 16,
    paddingBottom: 40,
  },
  card: {
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  word: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1D4ED8',
  },
  learnedBadge: {
    marginLeft: 8,
    marginTop: -8,
  },
  savedBadge: {
    marginLeft: 4,
    marginTop: -8,
  },
  pronunciation: {
    fontSize: 15,
    color: '#64748B',
    fontStyle: 'italic',
  },
  audioBtn: {
    padding: 8,
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginBottom: 12,
  },
  meaning: {
    fontSize: 16,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 8,
  },
  example: {
    fontSize: 15,
    color: '#475569',
    lineHeight: 22,
  },
  studyModesContainer: {
    marginTop: 12,
    marginBottom: 16,
  },
  studyModesTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#64748B',
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  studyModesRow: {
    flexDirection: 'row',
    gap: 12,
  },
  modeCardFlashcard: {
    flex: 1,
    backgroundColor: '#EFF6FF',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    gap: 8,
  },
  modeCardTextFlashcard: {
    color: '#1D4ED8',
    fontWeight: 'bold',
    fontSize: 15,
  },
  modeCardBlast: {
    flex: 1,
    backgroundColor: '#FAF5FF',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E9D5FF',
    gap: 8,
  },
  modeCardTextBlast: {
    color: '#9333EA',
    fontWeight: 'bold',
    fontSize: 15,
  }
});
