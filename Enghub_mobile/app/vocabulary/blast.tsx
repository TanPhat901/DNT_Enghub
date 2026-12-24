import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useWords } from '@/src/features/vocabulary/hooks';
import { useBlastGame } from '@/src/features/vocabulary/hooks/useBlastGame';
import { BlastMeteor } from '@/src/features/vocabulary/components/BlastMeteor';

export default function BlastGameScreen() {
  const { topicId } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { words, isLoading } = useWords(Number(topicId));

  const {
    score,
    highScore,
    combo,
    lives,
    isPlaying,
    gameOver,
    currentWord,
    hintString,
    isExploding,
    wordPos,
    startGame,
    handleSubmit
  } = useBlastGame(words, isLoading);

  const [inputText, setInputText] = useState('');
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  const onTextChange = (text: string) => {
    setInputText(text);
    const isHit = handleSubmit(text);
    if (isHit) {
      setInputText('');
    }
  };

  if (isLoading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#8B5CF6" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Stack.Screen options={{ headerShown: false }} />
      
      {/* Header */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 20) }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.stats}>
          <View style={styles.statPill}>
            <Ionicons name="trophy" size={16} color="#FBBF24" />
            <Text style={styles.statText}>{highScore}</Text>
          </View>
          <View style={styles.statPill}>
            <Ionicons name="heart" size={16} color="#EF4444" />
            <Text style={styles.statText}>{lives}</Text>
          </View>
          <View style={styles.statPill}>
            <Ionicons name="star" size={16} color="#F59E0B" />
            <Text style={styles.statText}>{score}</Text>
          </View>
        </View>
      </View>

      {/* Game Area */}
      <View style={styles.gameArea}>
        {/* Render Meteor */}
        {!gameOver && currentWord && (
          <BlastMeteor 
            wordPos={wordPos} 
            meaningVi={currentWord.meaning_vi} 
            hintString={hintString} 
            inputText={inputText}
            isExploded={isExploding}
          />
        )}

        {/* Combo Indicator */}
        {isPlaying && combo > 1 && (
          <View style={styles.comboBadge}>
            <Text style={styles.comboText}>Combo x{combo}</Text>
          </View>
        )}

        {/* Game Over Modal */}
        {gameOver && (
          <View style={styles.gameOverBox}>
            <Text style={styles.gameOverTitle}>GAME OVER</Text>
            <Text style={styles.gameOverScore}>Điểm của bạn: {score}</Text>
            {score >= highScore && score > 0 && (
              <Text style={styles.highScoreText}>Kỷ lục mới! 🎉</Text>
            )}
            <TouchableOpacity style={styles.restartBtn} onPress={startGame}>
              <Ionicons name="refresh" size={24} color="#FFFFFF" />
              <Text style={styles.restartBtnText}>Chơi lại</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Input Area */}
      <View style={styles.bottomArea}>
        {/* Cannon (Súng) */}
        <View style={styles.cannonMount}>
          <View style={styles.cannonBarrel} />
        </View>

        <View style={styles.inputContainer}>
          <TextInput
            ref={inputRef}
            style={[styles.input, isExploding && styles.inputSuccess]}
            placeholder="Gõ các chữ còn thiếu..."
            placeholderTextColor="#94A3B8"
            value={inputText}
            onChangeText={onTextChange}
            autoCapitalize="none"
            autoCorrect={false}
            editable={!gameOver}
            autoFocus={true}
          />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  backBtn: {
    padding: 8,
  },
  stats: {
    flexDirection: 'row',
    gap: 8,
  },
  statPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },
  statText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  gameArea: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  comboBadge: {
    position: 'absolute',
    top: 20,
    right: 20,
    backgroundColor: '#F59E0B',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  comboText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  bottomArea: {
    backgroundColor: '#1E293B',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    position: 'relative',
  },
  cannonMount: {
    position: 'absolute',
    top: -24,
    alignSelf: 'center',
    width: 48,
    height: 24,
    backgroundColor: '#475569',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    zIndex: 10,
    borderWidth: 2,
    borderColor: '#334155',
    borderBottomWidth: 0,
  },
  cannonBarrel: {
    position: 'absolute',
    top: -18,
    alignSelf: 'center',
    width: 16,
    height: 20,
    backgroundColor: '#94A3B8',
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  inputContainer: {
    padding: 16,
    paddingTop: 32, // chừa chỗ cho cannon
    paddingBottom: 32,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  input: {
    flex: 1,
    backgroundColor: '#0F172A',
    color: '#FFFFFF',
    fontSize: 18,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#334155',
    textAlign: 'center',
    letterSpacing: 2,
    fontWeight: 'bold',
  },
  inputSuccess: {
    borderColor: '#10B981',
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
  },
  gameOverBox: {
    position: 'absolute',
    top: '30%',
    alignSelf: 'center',
    backgroundColor: '#1E293B',
    padding: 32,
    borderRadius: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
    zIndex: 20,
  },
  gameOverTitle: {
    fontSize: 32,
    fontWeight: '900',
    color: '#EF4444',
    marginBottom: 8,
  },
  gameOverScore: {
    fontSize: 20,
    color: '#E2E8F0',
    marginBottom: 12,
  },
  highScoreText: {
    fontSize: 16,
    color: '#F59E0B',
    fontWeight: 'bold',
    marginBottom: 20,
  },
  restartBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#8B5CF6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  restartBtnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 18,
  }
});
