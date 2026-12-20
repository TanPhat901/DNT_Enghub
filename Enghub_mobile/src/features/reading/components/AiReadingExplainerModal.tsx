import React from 'react';
import { View, Text, StyleSheet, Modal, ScrollView, TouchableOpacity, ActivityIndicator, TouchableWithoutFeedback } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AiReadingAnalysisData } from '../services/aiReadingService';

interface AiReadingExplainerModalProps {
  visible: boolean;
  onClose: () => void;
  isAnalyzing: boolean;
  analysisData: AiReadingAnalysisData | null;
  sentence: string | null;
}

export const AiReadingExplainerModal: React.FC<AiReadingExplainerModalProps> = ({
  visible,
  onClose,
  isAnalyzing,
  analysisData,
  sentence
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        {/* Background layer để close modal khi bấm ra ngoài */}
        <TouchableWithoutFeedback onPress={onClose}>
          <View style={StyleSheet.absoluteFill} />
        </TouchableWithoutFeedback>
        
        {/* Nội dung modal không bị wrap bởi Touchable, tránh block ScrollView */}
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <Ionicons name="sparkles" size={24} color="#8B5CF6" />
              <Text style={styles.headerTitle}>AI Phân Tích Câu</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={24} color="#64748B" />
            </TouchableOpacity>
          </View>

          {sentence && (
            <View style={styles.sentenceBox}>
              <Text style={styles.sentenceText}>{sentence}</Text>
            </View>
          )}

          {isAnalyzing ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="large" color="#8B5CF6" />
              <Text style={styles.loadingText}>AI đang phân tích ngữ pháp, từ vựng và TOEIC Clues...</Text>
            </View>
          ) : analysisData ? (
            <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
              {/* Translation */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>🇻🇳 Dịch nghĩa</Text>
                <Text style={styles.sectionText}>{analysisData.translation}</Text>
              </View>

              {/* Grammar */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>📖 Ngữ pháp</Text>
                <Text style={styles.sectionText}>{analysisData.grammar}</Text>
              </View>

              {/* TOEIC Clue */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>💡 Manh mối TOEIC (Clue)</Text>
                <View style={styles.clueBox}>
                  <Text style={styles.clueText}>{analysisData.toeicClue}</Text>
                </View>
              </View>

              {/* Vocabulary */}
              {analysisData.importantVocab.length > 0 && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>📚 Từ vựng quan trọng</Text>
                  {analysisData.importantVocab.map((v, i) => (
                    <Text key={i} style={styles.bulletText}>
                      • <Text style={styles.boldWord}>{v.word}</Text>: {v.meaning}
                    </Text>
                  ))}
                </View>
              )}

              {/* Collocations */}
              {analysisData.collocations.length > 0 && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>🔗 Collocations</Text>
                  {analysisData.collocations.map((c, i) => (
                    <Text key={i} style={styles.bulletText}>• {c}</Text>
                  ))}
                </View>
              )}

              {/* Paraphrases */}
              {analysisData.paraphrases.length > 0 && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>✨ Paraphrase (Diễn đạt khác)</Text>
                  {analysisData.paraphrases.map((p, i) => (
                    <Text key={i} style={styles.bulletText}>• {p}</Text>
                  ))}
                </View>
              )}
              <View style={{ height: 40 }} />
            </ScrollView>
          ) : null}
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
    height: '92%',
    padding: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#6D28D9',
  },
  closeBtn: {
    padding: 4,
  },
  sentenceBox: {
    backgroundColor: '#F8FAFC',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#8B5CF6',
  },
  sentenceText: {
    fontSize: 16,
    color: '#1E293B',
    lineHeight: 24,
    fontWeight: '600',
  },
  loadingBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    color: '#8B5CF6',
    fontStyle: 'italic',
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  scrollContent: {
    flex: 1,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 8,
  },
  sectionText: {
    fontSize: 15,
    color: '#334155',
    lineHeight: 24,
  },
  clueBox: {
    backgroundColor: '#FEF3C7',
    padding: 12,
    borderRadius: 8,
  },
  clueText: {
    color: '#B45309',
    fontSize: 15,
    lineHeight: 22,
  },
  bulletText: {
    fontSize: 15,
    color: '#334155',
    lineHeight: 24,
    marginBottom: 4,
  },
  boldWord: {
    fontWeight: 'bold',
    color: '#1D4ED8',
  }
});
