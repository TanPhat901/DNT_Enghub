import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Image as RNImage, Platform } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as FileSystem from 'expo-file-system/legacy';
import * as Speech from 'expo-speech';
import AppCard from '@/src/core/components/ui/AppCard';
import { VocabularyWord } from '@/src/features/vocabulary/api';
import { scanImageForVocabulary, ScanResult } from '@/src/features/vocabulary/services/aiScannerService';
import { saveCustomWord } from '@/src/features/vocabulary/savedWordsStorage';
import { showAlert } from '@/src/core/utils/alert';

async function readImageAsBase64(uri: string): Promise<string> {
  if (Platform.OS === 'web') {
    const response = await fetch(uri);
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = typeof reader.result === 'string' ? reader.result : '';
        const base64 = result.includes(',') ? result.split(',')[1] : result;
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }
  return FileSystem.readAsStringAsync(uri, { encoding: 'base64' });
}

export default function VocabularyScannerScreen() {
  const { imageUri } = useLocalSearchParams<{ imageUri: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  
  const [result, setResult] = useState<ScanResult | null>(null);
  const [isScanning, setIsScanning] = useState(true);

  useEffect(() => {
    if (imageUri) {
      scanImage();
    } else {
      setIsScanning(false);
    }
    
    // Stop speech when navigating away from the screen
    return () => {
      Speech.stop();
    };
  }, [imageUri]);

  const scanImage = async () => {
    setIsScanning(true);
    try {
      const base64Image = await readImageAsBase64(imageUri as string);
      const scanRes = await scanImageForVocabulary(base64Image);
      
      // Auto assign IDs and save them to the custom dictionary & saved list
      scanRes.vocabulary.forEach((item, index) => {
        if (!item.id) {
          item.id = Date.now() + index;
        }
        saveCustomWord(item);
      });

      setResult(scanRes);
    } catch (error) {
      console.error('Failed to scan image', error);
      showAlert('Lỗi', 'Không thể trích xuất từ vựng. Vui lòng thử lại.');
    } finally {
      setIsScanning(false);
    }
  };

  const handleSpeak = (word: string) => {
    Speech.speak(word, { language: 'en-US' });
  };

  const renderItem = ({ item }: { item: VocabularyWord }) => (
    <TouchableOpacity 
      activeOpacity={0.7} 
      onPress={() => router.push(`/vocabulary/word/${item.id}`)}
    >
      <AppCard style={styles.wordCard}>
        <View style={styles.wordHeader}>
          <Text style={styles.wordTitle}>{item.word}</Text>
          <Text style={styles.wordPronunciation}>{item.pronunciation}</Text>
          <TouchableOpacity onPress={() => handleSpeak(item.word)} style={styles.speakerBtn}>
            <Ionicons name="volume-medium" size={20} color="#3B82F6" />
          </TouchableOpacity>
        </View>
        <Text style={styles.wordMeaning}>{item.meaning_vi}</Text>
        {item.context && (
          <View style={styles.extraInfoBox}>
            <Text style={styles.extraInfoLabel}>Ngữ cảnh & Cách dùng:</Text>
            <Text style={styles.extraInfoText}>{item.context}</Text>
          </View>
        )}
        
        {item.example_sentence_en && (
          <View style={styles.extraInfoBox}>
            <Text style={styles.extraInfoLabel}>Ví dụ:</Text>
            <Text style={styles.extraInfoText}>&ldquo;{item.example_sentence_en}&rdquo;</Text>
            {item.example_sentence_vi && (
              <Text style={styles.extraInfoSubText}>{item.example_sentence_vi}</Text>
            )}
          </View>
        )}

        <Ionicons name="chevron-forward" size={20} color="#CBD5E1" style={styles.arrowIcon} />
      </AppCard>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      
      {/* Yellow Custom Header */}
      <View style={[styles.customHeader, { paddingTop: Math.max(insets.top, 16) }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Kết quả quét AI</Text>
      </View>

      {/* Image Preview Area */}
      <View style={styles.previewContainer}>
        {imageUri ? (
          <RNImage source={{ uri: imageUri }} style={styles.previewImage} resizeMode="cover" />
        ) : (
          <View style={styles.previewPlaceholder}>
            <Ionicons name="image-outline" size={48} color="#94A3B8" />
          </View>
        )}
        
        {/* Overlay scanning effect */}
        {isScanning && (
          <View style={styles.scanningOverlay}>
            <ActivityIndicator size="large" color="#FFFFFF" />
            <Text style={styles.scanningText}>AI đang phân tích hình ảnh...</Text>
          </View>
        )}
      </View>

      {/* Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {!isScanning && result && (
          <View style={styles.resultHeader}>
            <Text style={styles.resultTitle}>Từ vựng trích xuất</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{result.vocabulary.length}</Text>
            </View>
          </View>
        )}

        {isScanning ? (
          <View style={styles.center}>
            <Text style={styles.waitingText}>Vui lòng chờ trong giây lát</Text>
          </View>
        ) : result && result.vocabulary.length > 0 ? (
          <View style={styles.listContent}>
            {result.vocabulary.map(item => renderItem({ item }))}
          </View>
        ) : (
          <View style={styles.center}>
            <Ionicons name="alert-circle-outline" size={64} color="#CBD5E1" />
            <Text style={styles.emptyText}>Không tìm thấy nội dung nào</Text>
            <Text style={styles.emptySubText}>Vui lòng thử chụp lại hình ảnh khác rõ nét hơn.</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={() => router.back()}>
              <Text style={styles.retryBtnText}>Chụp lại</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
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
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: '#60a5fa',
    zIndex: 10,
  },
  backBtn: {
    padding: 8,
    marginRight: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  previewContainer: {
    height: 200,
    backgroundColor: '#E2E8F0',
    position: 'relative',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  previewPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanningOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanningText: {
    color: '#FFFFFF',
    marginTop: 12,
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  translationContainer: {
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#475569',
    marginBottom: 8,
    marginLeft: 4,
  },
  textBox: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  originalText: {
    fontSize: 15,
    color: '#1E293B',
    lineHeight: 22,
  },
  translatedText: {
    fontSize: 15,
    color: '#166534',
    lineHeight: 22,
    fontWeight: '500',
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0F172A',
    marginRight: 8,
  },
  badge: {
    backgroundColor: '#FEF2F2',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  badgeText: {
    color: '#EF4444',
    fontWeight: 'bold',
    fontSize: 14,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  wordCard: {
    padding: 16,
    marginBottom: 12,
    position: 'relative',
    borderLeftWidth: 4,
    borderLeftColor: '#60a5fa',
  },
  wordHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 4,
  },
  wordTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0F172A',
    marginRight: 8,
  },
  wordPronunciation: {
    fontSize: 14,
    color: '#64748B',
  },
  wordMeaning: {
    fontSize: 15,
    color: '#10B981',
    fontWeight: '600',
    marginBottom: 8,
  },
  speakerBtn: {
    marginLeft: 8,
    padding: 4,
  },
  extraInfoBox: {
    backgroundColor: '#F1F5F9',
    padding: 8,
    borderRadius: 8,
    marginTop: 6,
  },
  extraInfoLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#475569',
    marginBottom: 2,
  },
  extraInfoText: {
    fontSize: 13,
    color: '#334155',
    lineHeight: 18,
  },
  extraInfoSubText: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 16,
    marginTop: 4,
    fontStyle: 'italic',
  },
  wordExample: {
    fontSize: 13,
    color: '#475569',
    fontStyle: 'italic',
    marginRight: 24,
  },
  arrowIcon: {
    position: 'absolute',
    right: 16,
    top: '50%',
    marginTop: -10,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  waitingText: {
    fontSize: 15,
    color: '#64748B',
    marginTop: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#475569',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubText: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 24,
  },
  retryBtn: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  retryBtnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  }
});
