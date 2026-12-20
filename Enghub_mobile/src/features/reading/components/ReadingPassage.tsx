import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppButton from '@/src/core/components/ui/AppButton';

interface ReadingPassageProps {
  blocks: { en: string; vi: string }[];
  fontSize: number;
  showTranslation: boolean;
  onWordPress: (word: string) => void;
  onSentenceAiPress: (sentence: string) => void;
  speedReadingActive: boolean;
  currentActiveSentenceIndex: number;
  globalStartIndex: number; // Để đồng bộ index qua nhiều passages
}

export const ReadingPassage: React.FC<ReadingPassageProps> = ({
  blocks,
  fontSize,
  showTranslation,
  onWordPress,
  onSentenceAiPress,
  speedReadingActive,
  currentActiveSentenceIndex,
  globalStartIndex
}) => {
  // State quản lý việc chọn nhiều từ (cụm danh từ)
  const [selectedRange, setSelectedRange] = useState<{ sentenceIndex: number; startWIdx: number; endWIdx: number } | null>(null);

  const handleWordPress = (sentenceIndex: number, wIdx: number, words: string[]) => {
    if (!selectedRange || selectedRange.sentenceIndex !== sentenceIndex) {
      // Lần chạm đầu tiên hoặc chạm sang câu khác
      setSelectedRange({ sentenceIndex, startWIdx: wIdx, endWIdx: wIdx });
      // Tự động dịch luôn nếu chỉ là 1 từ
      onWordPress(words[wIdx]);
    } else {
      const { startWIdx, endWIdx } = selectedRange;
      if (wIdx === startWIdx && wIdx === endWIdx) {
        // Chạm lại vào từ đang chọn -> Bỏ chọn
        setSelectedRange(null);
      } else {
        // Chạm vào từ khác trong cùng câu -> Chọn thành cụm
        const min = Math.min(startWIdx, wIdx);
        const max = Math.max(startWIdx, wIdx);
        setSelectedRange({ sentenceIndex, startWIdx: min, endWIdx: max });
      }
    }
  };

  const handleTranslatePhrase = (words: string[]) => {
    if (!selectedRange) return;
    const phrase = words.slice(selectedRange.startWIdx, selectedRange.endWIdx + 1).join(' ');
    onWordPress(phrase);
    setSelectedRange(null); // Reset sau khi tra
  };

  return (
    <View style={styles.container}>
      {blocks.map((block, index) => {
        const sentenceIndex = globalStartIndex + index;
        const isActive = speedReadingActive && currentActiveSentenceIndex === sentenceIndex;
        const isDimmed = speedReadingActive && currentActiveSentenceIndex !== sentenceIndex;
        const words = block.en.split(/\s+/);
        
        const isThisSentenceSelected = selectedRange?.sentenceIndex === sentenceIndex;

        return (
          <View 
            key={index} 
            style={[
              styles.sentenceBlock,
              isActive && styles.activeSentenceBox,
              isDimmed && styles.dimmedSentenceBox
            ]}
          >
            <View style={styles.enRow}>
              <View style={styles.wordsContainer}>
                {words.map((word, wIdx) => {
                  const isWordSelected = isThisSentenceSelected && wIdx >= selectedRange.startWIdx && wIdx <= selectedRange.endWIdx;
                  return (
                    <Text
                      key={wIdx}
                      style={[
                        styles.wordText,
                        { fontSize, lineHeight: fontSize * 1.6 },
                        isActive && styles.activeText,
                        isWordSelected && styles.selectedWordBg
                      ]}
                      onPress={() => handleWordPress(sentenceIndex, wIdx, words)}
                    >
                      {word}{' '}
                    </Text>
                  );
                })}
              </View>
              
              {/* Nút AI phân tích câu */}
              <TouchableOpacity 
                style={styles.aiBtn} 
                onPress={() => onSentenceAiPress(block.en)}
              >
                <Ionicons name="sparkles" size={16} color="#8B5CF6" />
              </TouchableOpacity>
            </View>

            {/* Nút dịch cụm từ (chỉ hiện khi chọn > 1 từ) */}
            {isThisSentenceSelected && selectedRange.startWIdx !== selectedRange.endWIdx && (
              <View style={styles.phraseActionRow}>
                <AppButton 
                  title="🔍 Dịch cụm từ này" 
                  onPress={() => handleTranslatePhrase(words)}
                  size="small"
                />
              </View>
            )}

            {showTranslation && block.vi ? (
              <Text style={[
                styles.contentVi, 
                { fontSize: fontSize * 0.9, lineHeight: fontSize * 1.5 },
                isDimmed && styles.dimmedText
              ]}>
                {block.vi}
              </Text>
            ) : null}
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 32,
  },
  sentenceBlock: {
    marginBottom: 20,
    padding: 8,
    borderRadius: 8,
  },
  activeSentenceBox: {
    backgroundColor: '#FEF3C7',
    borderLeftWidth: 4,
    borderLeftColor: '#F59E0B',
    paddingLeft: 12,
  },
  dimmedSentenceBox: {
    opacity: 0.3,
  },
  enRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  wordsContainer: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  wordText: {
    color: '#0F172A',
  },
  activeText: {
    color: '#B45309',
    fontWeight: 'bold',
  },
  selectedWordBg: {
    backgroundColor: '#BBF7D0', // Màu highlight rõ ràng (xanh nhạt)
    color: '#166534',
    fontWeight: 'bold',
  },
  dimmedText: {
    color: '#94A3B8',
  },
  aiBtn: {
    padding: 6,
    backgroundColor: '#F5F3FF',
    borderRadius: 16,
    marginLeft: 8,
    marginTop: 2,
  },
  phraseActionRow: {
    marginTop: 12,
    alignItems: 'flex-start',
  },
  contentVi: {
    color: '#64748B',
    fontStyle: 'italic',
    marginTop: 8,
    paddingLeft: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#93C5FD',
  },
});
