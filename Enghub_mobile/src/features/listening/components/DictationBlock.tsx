import React, { useRef, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { Sentence } from '../api';

interface DictationBlockProps {
  sentencesData: any[]; // Từ useDictationLogic
  hintLevel: number;
  showResult: boolean;
  dictationFullAnswer: Record<string, string>;
  onInputChange: (sentenceId: string, wordIndex: number, text: string) => void;
  onFullInputChange: (sentenceId: string, text: string) => void;
  getSentenceLabel: (index: number) => string;
}

export const DictationBlock: React.FC<DictationBlockProps> = ({
  sentencesData,
  hintLevel,
  showResult,
  dictationFullAnswer,
  onInputChange,
  onFullInputChange,
  getSentenceLabel
}) => {
  // Quản lý Refs để auto focus
  const inputRefs = useRef<Record<string, React.ComponentRef<typeof TextInput> | null>>({});

  const handleKeyPress = (e: any, sentenceId: string, currentWordIndex: number, sentenceData: any) => {
    if (e.nativeEvent.key === ' ' || e.nativeEvent.key === 'Enter') {
      e.preventDefault(); // Ngăn gõ phím space vào ô
      // Tìm next input chưa điền
      const targetIndexes = sentenceData.dictationTargetIndexes as number[];
      const currentIndexPos = targetIndexes.indexOf(currentWordIndex);
      
      for (let i = currentIndexPos + 1; i < targetIndexes.length; i++) {
        const nextWordIndex = targetIndexes[i];
        const isCorrect = sentenceData.correctWordIndexes.has(nextWordIndex);
        const isRevealed = sentenceData.revealedSet.has(nextWordIndex);
        
        if (!isCorrect && !isRevealed) {
          const nextRefKey = `${sentenceId}_${nextWordIndex}`;
          inputRefs.current[nextRefKey]?.focus();
          break;
        }
      }
    }
  };

  return (
    <View style={styles.transcriptBox}>
      {sentencesData.map(({ sentence, index, indexedTokens, wordIndexesToHide, correctWordIndexes, revealedSet, answers, isAnswerVisible }) => (
        <View key={sentence.id} style={styles.sentenceBlock}>
          {sentence.speaker && (
            <Text style={styles.speaker}>{sentence.speaker}:</Text>
          )}
          
          {hintLevel === 100 ? (
            <TextInput
              style={styles.fullInput}
              multiline
              placeholder="Gõ lại toàn bộ câu nghe được..."
              placeholderTextColor="#94A3B8"
              value={dictationFullAnswer[sentence.id] || ''}
              onChangeText={(val) => onFullInputChange(sentence.id, val)}
              editable={!isAnswerVisible}
            />
          ) : (
            <View style={styles.inlineContainer}>
              <Text style={styles.sentenceLabel}>{getSentenceLabel(index)}</Text>
              {indexedTokens.map((item: any, i: number) => {
                if (item.wordIndex === null) {
                  return <Text key={i} style={styles.inlinePunc}>{item.token}</Text>;
                }
                const isHidden = wordIndexesToHide.has(item.wordIndex);
                if (!isHidden) {
                  return <Text key={i} style={styles.inlineText}>{item.token}</Text>;
                }
                
                const isCorrect = correctWordIndexes.has(item.wordIndex);
                const isRevealed = revealedSet.has(item.wordIndex);
                const val = answers[item.wordIndex] || '';

                if (isCorrect || isRevealed) {
                  return (
                    <Text key={i} style={[styles.inlineText, isCorrect ? styles.textCorrect : styles.textRevealed]}>
                      {item.token}
                    </Text>
                  );
                }

                const refKey = `${sentence.id}_${item.wordIndex}`;

                return (
                  <TextInput
                    key={i}
                    ref={el => { inputRefs.current[refKey] = el; }}
                    style={[styles.inlineInput, showResult && val !== '' && !isCorrect && styles.inputWrong]}
                    value={val}
                    onChangeText={(v) => {
                      // Nếu text ends with space -> xoá space và auto focus
                      if (v.endsWith(' ')) {
                        onInputChange(sentence.id, item.wordIndex, v.trim());
                        // Gọi logic auto-focus (đã xử lý ở onKeyPress nhưng phòng hờ)
                      } else {
                        onInputChange(sentence.id, item.wordIndex, v);
                      }
                    }}
                    onKeyPress={(e) => handleKeyPress(e, sentence.id, item.wordIndex, sentencesData.find(s => s.sentence.id === sentence.id))}
                    autoCapitalize="none"
                    autoCorrect={false}
                    blurOnSubmit={false} // Ngăn tắt bàn phím khi nhấn enter
                  />
                );
              })}
            </View>
          )}

          {/* Translation (only show when done) */}
          {isAnswerVisible && sentence.translation && (
            <View style={styles.translationBox}>
              <Text style={styles.translationTitle}>Dịch nghĩa:</Text>
              <Text style={styles.sentenceVi}>{sentence.translation}</Text>
            </View>
          )}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  transcriptBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    minHeight: 200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  sentenceBlock: {
    marginBottom: 24,
  },
  speaker: {
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 8,
    fontSize: 16,
  },
  sentenceLabel: {
    fontWeight: 'bold',
    color: '#3B82F6',
    fontSize: 16,
    marginRight: 6,
    lineHeight: 32,
  },
  inlineContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  inlineText: {
    fontSize: 16,
    color: '#334155',
    lineHeight: 32,
    marginRight: 4,
  },
  inlinePunc: {
    fontSize: 16,
    color: '#334155',
    lineHeight: 32,
    marginRight: 4,
  },
  inlineInput: {
    borderBottomWidth: 2,
    borderBottomColor: '#94A3B8',
    minWidth: 50,
    fontSize: 16,
    color: '#004AC6',
    fontWeight: 'bold',
    textAlign: 'center',
    marginRight: 4,
    paddingVertical: 2,
    paddingHorizontal: 4,
  },
  inputWrong: {
    color: '#EF4444',
    borderBottomColor: '#EF4444',
  },
  textCorrect: {
    color: '#10B981',
    fontWeight: 'bold',
  },
  textRevealed: {
    color: '#F59E0B',
    fontWeight: 'bold',
  },
  fullInput: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: 'top',
    backgroundColor: '#F8FAFC',
  },
  translationBox: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  translationTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#64748B',
    marginBottom: 4,
  },
  sentenceVi: {
    fontSize: 15,
    color: '#64748B',
    lineHeight: 22,
    fontStyle: 'italic',
  }
});
