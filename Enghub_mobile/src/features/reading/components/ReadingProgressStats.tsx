import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface ReadingProgressStatsProps {
  progressPercent: number;
  timeSpentStr: string;
  currentWpm: number;
  etaStr: string;
}

export const ReadingProgressStats: React.FC<ReadingProgressStatsProps> = ({
  progressPercent,
  timeSpentStr,
  currentWpm,
  etaStr
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.statItem}>
        <Ionicons name="time-outline" size={16} color="#64748B" />
        <Text style={styles.statText}>{timeSpentStr}</Text>
      </View>
      <View style={styles.statItem}>
        <Ionicons name="speedometer-outline" size={16} color="#3B82F6" />
        <Text style={[styles.statText, { color: '#3B82F6' }]}>{currentWpm} WPM</Text>
      </View>
      <View style={styles.statItem}>
        <Ionicons name="hourglass-outline" size={16} color="#F59E0B" />
        <Text style={[styles.statText, { color: '#F59E0B' }]}>ETA: {etaStr}</Text>
      </View>
      <View style={styles.progressBox}>
        <Text style={styles.progressText}>{progressPercent}%</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  progressBox: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  progressText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#0F172A',
  }
});
