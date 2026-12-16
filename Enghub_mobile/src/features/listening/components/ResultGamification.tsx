import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface ResultGamificationProps {
  accuracy: number;
  xpGained: number;
  streak: number;
}

export const ResultGamification: React.FC<ResultGamificationProps> = ({ accuracy, xpGained, streak }) => {
  const scaleAnim = useRef(new Animated.Value(0.5)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      tension: 50,
      friction: 5,
      useNativeDriver: true,
    }).start();
    
    Animated.timing(opacityAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, [accuracy]);

  const getGamificationData = () => {
    if (accuracy === 100) return { title: 'Perfect!', color: '#10B981', icon: 'trophy' };
    if (accuracy >= 90) return { title: 'Excellent!', color: '#3B82F6', icon: 'star' };
    if (accuracy >= 70) return { title: 'Good Job!', color: '#F59E0B', icon: 'thumbs-up' };
    return { title: 'Try Again!', color: '#EF4444', icon: 'refresh' };
  };

  const { title, color, icon } = getGamificationData();

  return (
    <Animated.View style={[styles.container, { transform: [{ scale: scaleAnim }], opacity: opacityAnim, borderColor: color }]}>
      <View style={[styles.iconBox, { backgroundColor: color }]}>
        <Ionicons name={icon as any} size={32} color="#FFFFFF" />
      </View>
      <Text style={[styles.title, { color }]}>{title}</Text>
      
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{accuracy}%</Text>
          <Text style={styles.statLabel}>Accuracy</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>+{xpGained}</Text>
          <Text style={styles.statLabel}>XP Gained</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>🔥 {streak}</Text>
          <Text style={styles.statLabel}>Streak</Text>
        </View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    marginVertical: 16,
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  iconBox: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    marginBottom: 20,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 13,
    color: '#64748B',
  }
});
