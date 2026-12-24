import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';

interface AudioPlayerProps {
  isPlaying: boolean;
  isBuffering: boolean;
  isReady?: boolean;
  error?: string | null;
  position: number;
  duration: number;
  rate: number;
  onPlayPause: () => void;
  onRetry?: () => void;
  onSeek: (value: number) => void;
  onSkipForward: () => void;
  onSkipBackward: () => void;
  onChangeSpeed: () => void;
}

const formatTime = (ms: number) => {
  if (!ms || isNaN(ms)) return '0:00';
  const totalSeconds = Math.floor(ms / 1000);
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
};

export const AudioPlayer: React.FC<AudioPlayerProps> = ({
  isPlaying,
  isBuffering,
  isReady = true,
  error = null,
  position,
  duration,
  rate,
  onPlayPause,
  onRetry,
  onSeek,
  onSkipForward,
  onSkipBackward,
  onChangeSpeed,
}) => {
  const isDisabled = isBuffering || !isReady;

  return (
    <View style={styles.container}>
      {error && (
        <View style={styles.errorRow}>
          <Ionicons name="alert-circle-outline" size={18} color="#DC2626" />
          <Text style={styles.errorText}>{error}</Text>
          {onRetry && (
            <TouchableOpacity style={styles.retryBtn} onPress={onRetry}>
              <Text style={styles.retryText}>Thử lại</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      <View style={styles.topRow}>
        <TouchableOpacity style={styles.speedBtn} onPress={onChangeSpeed}>
          <Text style={styles.speedText}>{rate}x</Text>
        </TouchableOpacity>
        
        <View style={styles.controlsRow}>
          <TouchableOpacity style={styles.skipBtn} onPress={onSkipBackward} disabled={isDisabled}>
            <Ionicons name="play-back" size={24} color={isDisabled ? "#CBD5E1" : "#64748B"} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.playBtn, isDisabled && styles.playBtnDisabled]}
            onPress={onPlayPause}
            disabled={isDisabled}
          >
            {isBuffering ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Ionicons name={isPlaying ? "pause" : "play"} size={32} color="#FFFFFF" style={{ marginLeft: isPlaying ? 0 : 4 }} />
            )}
          </TouchableOpacity>

          <TouchableOpacity style={styles.skipBtn} onPress={onSkipForward} disabled={isDisabled}>
            <Ionicons name="play-forward" size={24} color={isDisabled ? "#CBD5E1" : "#64748B"} />
          </TouchableOpacity>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.progressRow}>
        <Text style={styles.timeText}>{formatTime(position)}</Text>
        <Slider
          style={styles.slider}
          minimumValue={0}
          maximumValue={duration || 1}
          value={Math.min(position, duration || 1)}
          onSlidingComplete={onSeek}
          disabled={isDisabled || duration <= 0}
          minimumTrackTintColor="#EF4444"
          maximumTrackTintColor="#E2E8F0"
          thumbTintColor="#EF4444"
        />
        <Text style={styles.timeText}>{formatTime(duration)}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
    marginBottom: 24,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
  },
  playBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#EF4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  playBtnDisabled: {
    opacity: 0.6,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 12,
    gap: 8,
  },
  errorText: {
    flex: 1,
    color: '#B91C1C',
    fontSize: 12,
  },
  retryBtn: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  retryText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  skipBtn: {
    padding: 8,
  },
  speedBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#F1F5F9',
    borderRadius: 16,
  },
  speedText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#334155',
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  slider: {
    flex: 1,
    height: 40,
  },
  timeText: {
    fontSize: 12,
    color: '#64748B',
    fontVariant: ['tabular-nums'],
    minWidth: 40,
    textAlign: 'center',
  }
});
