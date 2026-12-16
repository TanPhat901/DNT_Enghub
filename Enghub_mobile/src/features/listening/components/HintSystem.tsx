import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ListeningHintLevel } from '../utils';

interface HintSystemProps {
  hintLevel: ListeningHintLevel;
  onChangeHint: (level: ListeningHintLevel) => void;
  disabled?: boolean;
}

export const HintSystem: React.FC<HintSystemProps> = ({ hintLevel, onChangeHint, disabled }) => {
  return (
    <View style={styles.hintTabs}>
      {[30, 50, 100].map(level => (
        <TouchableOpacity 
          key={level}
          style={[styles.hintTab, hintLevel === level && styles.hintTabActive]}
          onPress={() => !disabled && onChangeHint(level as ListeningHintLevel)}
          activeOpacity={disabled ? 1 : 0.7}
        >
          <Text style={[styles.hintTabText, hintLevel === level && styles.hintTabTextActive]}>
            {level}%
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  hintTabs: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 20,
    padding: 4,
  },
  hintTab: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
  },
  hintTabActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
    elevation: 1,
  },
  hintTabText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#64748B',
  },
  hintTabTextActive: {
    color: '#004AC6',
  }
});
