import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, useWindowDimensions } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const WRITING_OPTIONS = [
  {
    id: 'practice',
    title: 'Luyện viết',
    description: 'Viết thư, công việc',
    icon: 'pencil',
    emoji: '✍️',
    route: '/writing/practice',
    bg: '#E0F8ED', // Mint
    color: '#059669',
  },
  {
    id: 'generate',
    title: 'Đề bài AI',
    description: 'Sinh đề tự động',
    icon: 'sparkles',
    emoji: '🤖',
    route: '/writing/generate',
    bg: '#F5F3FF', // Purple
    color: '#8B5CF6',
  },
  {
    id: 'translate_vi_en',
    title: 'Dịch V → A',
    description: 'Luyện phản xạ',
    icon: 'language',
    emoji: '🌍',
    route: '/writing/translate?lang=vi',
    bg: '#FDF2F8', // Pink
    color: '#EC4899',
  },
  {
    id: 'translate_en_vi',
    title: 'Dịch A → V',
    description: 'Luyện đọc hiểu',
    icon: 'swap-horizontal',
    emoji: '🔄',
    route: '/writing/translate?lang=en',
    bg: '#EFF6FF', // Blue
    color: '#3B82F6',
  }
];

export default function WritingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  return (
    <View style={styles.container}>
      {/* Vibrant Header */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 16) }]}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.title}>Viết & Dịch</Text>
            <Text style={styles.subtitle}>Cải thiện kỹ năng với AI</Text>
          </View>
          <View style={styles.headerIcon}>
            <Ionicons name="pencil" size={36} color="rgba(255,255,255,0.3)" />
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleWrapper}>
            <View style={[styles.sectionTitleIndicator, { backgroundColor: '#8B5CF6' }]} />
            <Text style={styles.sectionTitle}>Chế độ luyện tập</Text>
          </View>
        </View>

        <View style={styles.bentoGrid}>
          {WRITING_OPTIONS.map((option) => (
            <TouchableOpacity 
              key={option.id} 
              activeOpacity={0.9}
              style={[styles.bentoCard, { backgroundColor: option.bg, width: (width - 32 - 16) / 2 }]}
              onPress={() => router.push(option.route as any)}
            >
              <View style={styles.bentoContent}>
                <View style={[styles.bentoIconWrapper, { backgroundColor: '#FFFFFF' }]}>
                  <Ionicons name={option.icon as any} size={24} color={option.color} />
                </View>
                <View style={styles.bentoTextWrap}>
                  <Text style={[styles.bentoTitle, { color: option.color }]}>{option.title}</Text>
                  <Text style={styles.bentoSubtitle}>{option.description}</Text>
                </View>
              </View>
              
              {/* Watermark Emoji */}
              <Text style={styles.watermarkEmoji}>{option.emoji}</Text>
            </TouchableOpacity>
          ))}
        </View>
        
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  header: {
    backgroundColor: '#60a5fa',
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    marginTop: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 4,
    fontWeight: '600',
  },
  headerIcon: {
    padding: 12,
  },
  content: {
    flex: 1,
    marginTop: -20, 
    backgroundColor: '#F3F4F6',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 16,
    paddingTop: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitleWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitleIndicator: {
    width: 4,
    height: 16,
    backgroundColor: '#8B5CF6', 
    borderRadius: 2,
    marginRight: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  bentoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  bentoCard: {
    aspectRatio: 0.9, 
    borderRadius: 24,
    padding: 16,
    marginBottom: 16,
    overflow: 'hidden', 
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  bentoContent: {
    flex: 1,
    justifyContent: 'space-between',
    zIndex: 2,
  },
  bentoIconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  bentoTextWrap: {
    marginTop: 'auto',
  },
  bentoTitle: {
    fontSize: 17,
    fontWeight: '900',
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  bentoSubtitle: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600',
  },
  watermarkEmoji: {
    position: 'absolute',
    right: -10,
    bottom: -15,
    fontSize: 70,
    opacity: 0.2, // very subtle
    zIndex: 1,
  },
});
