import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ActivityIndicator, TouchableWithoutFeedback, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppButton from '@/src/core/components/ui/AppButton';

interface WordExplainerModalProps {
  visible: boolean;
  onClose: () => void;
  isLoading: boolean;
  wordData: any;
  onPlayPronunciation: () => void;
}

export const WordExplainerModal: React.FC<WordExplainerModalProps> = ({
  visible,
  onClose,
  isLoading,
  wordData,
  onPlayPronunciation
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <TouchableWithoutFeedback onPress={onClose}>
          <View style={StyleSheet.absoluteFill} />
        </TouchableWithoutFeedback>
        
        <View style={styles.modalContent}>
          <View style={styles.dragHandle} />
          
          {isLoading ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="large" color="#1D4ED8" />
              <Text style={styles.loadingText}>AI đang phân tích từ vựng trong ngữ cảnh...</Text>
            </View>
          ) : wordData ? (
            <View style={styles.content}>
              <View style={styles.header}>
                <View>
                  <View style={styles.wordRow}>
                    <Text style={styles.word}>{wordData.word}</Text>
                    {wordData.partOfSpeech && (
                      <Text style={styles.posBadge}>{wordData.partOfSpeech}</Text>
                    )}
                  </View>
                  <Text style={styles.pronunciation}>{wordData.pronunciation}</Text>
                </View>
                {wordData.pronunciation ? (
                  <TouchableOpacity style={styles.audioBtn} onPress={onPlayPronunciation}>
                    <Ionicons name="volume-high" size={24} color="#1D4ED8" />
                  </TouchableOpacity>
                ) : null}
              </View>

              <View style={styles.divider} />

              <ScrollView style={styles.scrollArea} showsVerticalScrollIndicator={false}>
                {/* 1. Nghĩa theo ngữ cảnh */}
                <Text style={styles.meaningTitle}>🇻🇳 Dịch theo ngữ cảnh:</Text>
                <Text style={styles.meaningText}>{wordData.meaning}</Text>

                {/* 2. Dịch cả câu */}
                {wordData.sentenceTranslation && (
                  <View style={styles.infoBox}>
                    <Text style={styles.infoTitle}>📖 Dịch cả câu (Context):</Text>
                    <Text style={styles.infoText}>{wordData.sentenceTranslation}</Text>
                  </View>
                )}

                {/* 3. AI Giải thích ngữ cảnh */}
                {wordData.aiUsage && (
                  <View style={[styles.infoBox, { backgroundColor: '#F5F3FF' }]}>
                    <Text style={[styles.infoTitle, { color: '#6D28D9' }]}>🤖 AI Phân Tích Usage:</Text>
                    <Text style={[styles.infoText, { color: '#4C1D95' }]}>{wordData.aiUsage}</Text>
                  </View>
                )}

                {/* 4. Collocations */}
                {wordData.collocations && wordData.collocations.length > 0 && (
                  <View style={styles.infoBox}>
                    <Text style={styles.infoTitle}>🔗 Collocations thường gặp:</Text>
                    {wordData.collocations.map((c: string, idx: number) => (
                      <Text key={idx} style={styles.listItem}>• {c}</Text>
                    ))}
                  </View>
                )}

                {/* 5. Đồng nghĩa / Trái nghĩa */}
                {(wordData.synonyms?.length > 0 || wordData.antonyms?.length > 0) && (
                  <View style={styles.rowInfo}>
                    {wordData.synonyms?.length > 0 && (
                      <View style={{ flex: 1 }}>
                        <Text style={styles.infoTitle}>✨ Đồng nghĩa:</Text>
                        <Text style={styles.infoText}>{wordData.synonyms.join(', ')}</Text>
                      </View>
                    )}
                    {wordData.antonyms?.length > 0 && (
                      <View style={{ flex: 1 }}>
                        <Text style={styles.infoTitle}>⚡ Trái nghĩa:</Text>
                        <Text style={styles.infoText}>{wordData.antonyms.join(', ')}</Text>
                      </View>
                    )}
                  </View>
                )}

                {/* 6. Ví dụ */}
                {wordData.example ? (
                  <View style={styles.exampleBox}>
                    <Text style={styles.exampleTitle}>📝 Ví dụ khác:</Text>
                    <Text style={styles.exampleText}>{wordData.example}</Text>
                  </View>
                ) : null}
                
                <AppButton 
                  title="Lưu vào Notebook" 
                  onPress={() => {
                    onClose();
                  }}
                  style={styles.saveBtn}
                />
              </ScrollView>
            </View>
          ) : (
            <Text style={styles.errorText}>Không tìm thấy thông tin từ vựng.</Text>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    height: '75%',
  },
  dragHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#E2E8F0',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 20,
  },
  loadingBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    color: '#1D4ED8',
    fontStyle: 'italic',
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  wordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  word: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  posBadge: {
    backgroundColor: '#E2E8F0',
    color: '#475569',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    fontSize: 12,
    fontWeight: 'bold',
  },
  pronunciation: {
    fontSize: 16,
    color: '#64748B',
    fontStyle: 'italic',
    marginTop: 4,
  },
  audioBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 16,
  },
  scrollArea: {
    flexGrow: 1,
  },
  meaningTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#475569',
    marginBottom: 4,
  },
  meaningText: {
    fontSize: 18,
    color: '#1E293B',
    lineHeight: 28,
    marginBottom: 16,
  },
  infoBox: {
    marginBottom: 16,
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 8,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#475569',
    marginBottom: 4,
  },
  infoText: {
    fontSize: 15,
    color: '#334155',
    lineHeight: 22,
  },
  listItem: {
    fontSize: 15,
    color: '#334155',
    lineHeight: 24,
  },
  rowInfo: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  exampleBox: {
    marginTop: 8,
    backgroundColor: '#F1F5F9',
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#3B82F6',
  },
  exampleTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1D4ED8',
    marginBottom: 4,
  },
  exampleText: {
    fontSize: 15,
    color: '#1E293B',
    fontStyle: 'italic',
    lineHeight: 22,
  },
  saveBtn: {
    marginTop: 24,
    marginBottom: 16,
  },
  errorText: {
    textAlign: 'center',
    color: '#EF4444',
    marginTop: 20,
  }
});
