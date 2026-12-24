import React from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { EvaluationReport } from '@/src/features/writing/components/EvaluationReport';
import { AiWritingEvaluation, AiTranslationEvaluation } from '@/src/features/writing/types';
import { Ionicons } from '@expo/vector-icons';

export default function EvaluationScreen() {
  const { type, data } = useLocalSearchParams<{ type: 'writing' | 'translation', data: string }>();
  const router = useRouter();

  if (!data) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.errorText}>Không tìm thấy dữ liệu đánh giá.</Text>
      </View>
    );
  }

  let parsedData: any;
  try {
    parsedData = JSON.parse(data);
  } catch (e) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.errorText}>Dữ liệu đánh giá bị lỗi.</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: Math.max(0, 24) }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.customHeader}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Báo Cáo Đánh Giá</Text>
        <View style={{ width: 40 }} />
      </View>
      
      <EvaluationReport type={type} data={parsedData} />

      <View style={styles.footer}>
        <TouchableOpacity style={styles.doneBtn} onPress={() => router.navigate('/(tabs)/writing')}>
          <Ionicons name="home" size={20} color="#FFFFFF" />
          <Text style={styles.doneBtnText}>Về trang chính</Text>
        </TouchableOpacity>
      </View>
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
  backBtn: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#EF4444',
  },
  footer: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  doneBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3B82F6',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  doneBtnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  }
});
