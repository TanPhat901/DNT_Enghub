import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { AiWritingEvaluation, AiTranslationEvaluation } from '../types';
import { Ionicons } from '@expo/vector-icons';
import AppCard from '@/src/core/components/ui/AppCard';

interface WritingReportProps {
  type: 'writing';
  data: AiWritingEvaluation;
}

interface TranslationReportProps {
  type: 'translation';
  data: AiTranslationEvaluation;
}

type EvaluationReportProps = WritingReportProps | TranslationReportProps;

export const EvaluationReport: React.FC<EvaluationReportProps> = (props) => {
  if (props.type === 'writing') {
    const { data } = props;
    return (
      <ScrollView contentContainerStyle={styles.container}>
        <AppCard style={styles.card}>
          <Text style={styles.title}>Kết Quả Đánh Giá</Text>
          <View style={styles.scoreRow}>
            <View style={styles.scoreBox}>
              <Text style={styles.scoreLabel}>Overall</Text>
              <Text style={[styles.scoreValue, { color: '#3B82F6' }]}>{data.scores.overall}/10</Text>
            </View>
            <View style={styles.scoreBox}>
              <Text style={styles.scoreLabel}>Task</Text>
              <Text style={styles.scoreValue}>{data.scores.taskCompletion}/10</Text>
            </View>
            <View style={styles.scoreBox}>
              <Text style={styles.scoreLabel}>Grammar</Text>
              <Text style={styles.scoreValue}>{data.scores.grammar}/10</Text>
            </View>
          </View>
          <View style={styles.scoreRow}>
            <View style={styles.scoreBox}>
              <Text style={styles.scoreLabel}>Vocab</Text>
              <Text style={styles.scoreValue}>{data.scores.vocabulary}/10</Text>
            </View>
            <View style={styles.scoreBox}>
              <Text style={styles.scoreLabel}>Coherence</Text>
              <Text style={styles.scoreValue}>{data.scores.coherence}/10</Text>
            </View>
            <View style={styles.scoreBox}>
              <Text style={styles.scoreLabel}>Natural</Text>
              <Text style={styles.scoreValue}>{data.scores.naturalness}/10</Text>
            </View>
          </View>
        </AppCard>

        <AppCard style={styles.card}>
          <Text style={styles.sectionTitle}>Nhận Xét</Text>
          <Text style={styles.text}>{data.feedback.overallComment}</Text>
          
          {data.feedback.strengths.length > 0 && (
            <View style={styles.list}>
              <Text style={styles.listTitle}>Điểm mạnh:</Text>
              {data.feedback.strengths.map((item, idx) => (
                <Text key={idx} style={styles.listItem}>+ {item}</Text>
              ))}
            </View>
          )}

          {data.feedback.improvements.length > 0 && (
            <View style={styles.list}>
              <Text style={styles.listTitle}>Cần cải thiện:</Text>
              {data.feedback.improvements.map((item, idx) => (
                <Text key={idx} style={styles.listItem}>- {item}</Text>
              ))}
            </View>
          )}
        </AppCard>

        {data.errors.length > 0 && (
          <AppCard style={styles.card}>
            <Text style={styles.sectionTitle}>Lỗi Cần Sửa ({data.errors.length})</Text>
            {data.errors.map((error, idx) => (
              <View key={idx} style={styles.errorItem}>
                <View style={styles.errorHeader}>
                  <Text style={styles.errorType}>{error.errorType}</Text>
                </View>
                <Text style={styles.originalText}>&ldquo;{error.originalText}&rdquo;</Text>
                <Text style={styles.correctionText}>→ {error.correction}</Text>
                <Text style={styles.explanationText}>{error.explanation}</Text>
              </View>
            ))}
          </AppCard>
        )}

        <AppCard style={styles.card}>
          <Text style={styles.sectionTitle}>Bài Mẫu Tham Khảo</Text>
          <Text style={styles.text}>{data.sampleAnswer}</Text>
        </AppCard>
      </ScrollView>
    );
  }

  // Translation Report
  const { data } = props;
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <AppCard style={styles.card}>
        <Text style={styles.title}>Kết Quả Đánh Giá Dịch Thuật</Text>
        <View style={styles.scoreRow}>
          <View style={styles.scoreBox}>
            <Text style={styles.scoreLabel}>Overall</Text>
            <Text style={[styles.scoreValue, { color: '#10B981' }]}>{data.overall}/10</Text>
          </View>
          <View style={styles.scoreBox}>
            <Text style={styles.scoreLabel}>Accuracy</Text>
            <Text style={styles.scoreValue}>{data.accuracy}/10</Text>
          </View>
          <View style={styles.scoreBox}>
            <Text style={styles.scoreLabel}>Natural</Text>
            <Text style={styles.scoreValue}>{data.naturalness}/10</Text>
          </View>
        </View>
        <Text style={[styles.text, { marginTop: 12 }]}>{data.feedback}</Text>
      </AppCard>

      {data.errors.length > 0 && (
        <AppCard style={styles.card}>
          <Text style={styles.sectionTitle}>Phân Tích Lỗi ({data.errors.length})</Text>
          {data.errors.map((error, idx) => (
            <View key={idx} style={styles.errorItem}>
              <Text style={styles.originalText}>Từ gốc: &ldquo;{error.originalSegment}&rdquo;</Text>
              <Text style={styles.wrongText}>Bạn dịch: &ldquo;{error.userTranslation}&rdquo;</Text>
              <Text style={styles.correctionText}>Sửa thành: &ldquo;{error.correction}&rdquo;</Text>
              <Text style={styles.explanationText}>{error.explanation}</Text>
            </View>
          ))}
        </AppCard>
      )}

      <AppCard style={styles.card}>
        <Text style={styles.sectionTitle}>Bản Dịch Chuẩn</Text>
        <Text style={styles.text}>{data.referenceTranslation}</Text>
      </AppCard>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 16,
  },
  card: {
    padding: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 16,
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 12,
  },
  scoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  scoreBox: {
    flex: 1,
    alignItems: 'center',
    padding: 8,
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    marginHorizontal: 4,
  },
  scoreLabel: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
    marginBottom: 4,
  },
  scoreValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#334155',
  },
  text: {
    fontSize: 16,
    color: '#334155',
    lineHeight: 24,
  },
  list: {
    marginTop: 12,
  },
  listTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#475569',
    marginBottom: 4,
  },
  listItem: {
    fontSize: 15,
    color: '#334155',
    lineHeight: 22,
    marginLeft: 8,
  },
  errorItem: {
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#EF4444',
  },
  errorHeader: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  errorType: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#EF4444',
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  originalText: {
    fontSize: 15,
    color: '#64748B',
    textDecorationLine: 'line-through',
    marginBottom: 4,
  },
  wrongText: {
    fontSize: 15,
    color: '#EF4444',
    marginBottom: 4,
  },
  correctionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#10B981',
    marginBottom: 4,
  },
  explanationText: {
    fontSize: 14,
    color: '#475569',
    fontStyle: 'italic',
  }
});
