import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';

interface SpeedReadingControllerProps {
  isPlaying: boolean;
  onPlayPause: () => void;
  wpm: number;
  onWpmChange: (val: number) => void;
}

export const SpeedReadingController: React.FC<SpeedReadingControllerProps> = ({
  isPlaying,
  onPlayPause,
  wpm,
  onWpmChange
}) => {
  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.playBtn} onPress={onPlayPause}>
        <Ionicons name={isPlaying ? "pause" : "play"} size={24} color="#FFFFFF" style={{ marginLeft: isPlaying ? 0 : 2 }} />
      </TouchableOpacity>
      
      <View style={styles.sliderBox}>
        <Text style={styles.label}>Tốc độ:</Text>
        <Slider
          style={styles.slider}
          minimumValue={100}
          maximumValue={400}
          step={10}
          value={wpm}
          onValueChange={onWpmChange}
          minimumTrackTintColor="#3B82F6"
          maximumTrackTintColor="#CBD5E1"
          thumbTintColor="#3B82F6"
        />
        <Text style={styles.value}>{wpm} WPM</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 24,
    left: 24,
    right: 24,
    backgroundColor: '#1E293B',
    borderRadius: 32,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  playBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#3B82F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  sliderBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  label: {
    color: '#94A3B8',
    fontSize: 13,
    marginRight: 8,
  },
  slider: {
    flex: 1,
    height: 40,
  },
  value: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: 'bold',
    minWidth: 65,
    textAlign: 'right',
  }
});
