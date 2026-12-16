import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AiListeningService, AiListeningAnalysisData } from '../services/aiListeningService';

interface AiListeningAnalysisProps {
  sentence: string;
}

export const AiListeningAnalysis: React.FC<AiListeningAnalysisProps> = ({ sentence }) => {
  const [data, setData] = useState<AiListeningAnalysisData | null>(null);
  const [loading, setLoading] = useState(false);
  const [hasRequested, setHasRequested] = useState(false);

  const handleAnalyze = async () => {
    if (!sentence) return;
    setLoading(true);
    setHasRequested(true);
    try {
      const result = await AiListeningService.analyzeSentence(sentence);
      setData(result);
    } catch (error) {
      console.error(error);
      setHasRequested(false);
    } finally {
      setLoading(false);
    }
  };

  if (!hasRequested) {
    return (
      <TouchableOpacity style={styles.askBtn} onPress={handleAnalyze}>
        <Ionicons name="sparkles" size={20} color="#FFFFFF" />
        <Text style={styles.askBtnText}>🤖 AI Phân tích câu</Text>
      </TouchableOpacity>
    );
  }

  if (loading) {
    return (
      <View style={styles.loadingBox}>
        <ActivityIndicator size="small" color="#8B5CF6" />
        <Text style={styles.loadingText}>AI đang phân tích ngữ pháp và từ vựng...</Text>
      </View>
    );
  }

  if (!data) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Ionicons name="sparkles" size={20} color="#8B5CF6" />
        <Text style={styles.headerTitle}>AI Analysis</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Dịch nghĩa:</Text>
        <Text style={styles.sectionText}>{data.translation}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Ngữ cảnh & Ý nghĩa:</Text>
        <Text style={styles.sectionText}>{data.meaning}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Ngữ pháp áp dụng:</Text>
        <Text style={styles.sectionText}>{data.grammar}</Text>
        <Text style={styles.reasonText}>{data.reasoning}</Text>
      </View>

      {data.collocations.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Cụm từ liên quan (Collocations):</Text>
          {data.collocations.map((col, idx) => (
            <Text key={idx} style={styles.bulletText}>• {col}</Text>
          ))}
        </View>
      )}

      {data.examples.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ví dụ tương tự:</Text>
          {data.examples.map((ex, idx) => (
            <Text key={idx} style={styles.bulletText}>• {ex}</Text>
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  askBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#8B5CF6',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
    marginTop: 16,
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  askBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loadingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    backgroundColor: '#F5F3FF',
    borderRadius: 12,
    marginTop: 16,
    gap: 8,
  },
  loadingText: {
    color: '#8B5CF6',
    fontStyle: 'italic',
  },
  container: {
    backgroundColor: '#F5F3FF',
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#DDD6FE',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#DDD6FE',
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#6D28D9',
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#4C1D95',
    marginBottom: 6,
  },
  sectionText: {
    fontSize: 15,
    color: '#334155',
    lineHeight: 22,
  },
  reasonText: {
    fontSize: 14,
    color: '#64748B',
    fontStyle: 'italic',
    marginTop: 6,
  },
  bulletText: {
    fontSize: 15,
    color: '#334155',
    lineHeight: 24,
    marginLeft: 8,
  }
});
