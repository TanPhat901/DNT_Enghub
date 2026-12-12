import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Animated, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface BlastMeteorProps {
  wordPos: Animated.ValueXY;
  meaningVi: string;
  hintString: string;
  inputText: string;
  isExploded?: boolean;
}

export const BlastMeteor: React.FC<BlastMeteorProps> = ({ wordPos, meaningVi, hintString, inputText, isExploded }) => {
  const { height: screenHeight } = useWindowDimensions();
  const [pos, setPos] = useState({ x: 0, y: -50 });

  useEffect(() => {
    const id = wordPos.addListener((val) => {
      setPos(val);
    });
    return () => {
      wordPos.removeListener(id);
    };
  }, [wordPos]);

  // Replace underscores with typed characters
  let charIndex = 0;
  const displayHint = hintString.replace(/_/g, () => {
    if (charIndex < inputText.length) {
      const char = inputText[charIndex];
      charIndex++;
      return char;
    }
    return '_';
  });

  // Calculate Laser pointing from Meteor to Cannon
  // Cannon is approx at global X = center (relative dx = -pos.x)
  // Cannon is approx at local Y = SCREEN_HEIGHT * 0.6 + 50 (when it dies). 
  // Let's use SCREEN_HEIGHT - 350 for laser targeting bottom center
  const dx = -pos.x;
  const dy = (screenHeight - 350) - pos.y;
  const distance = Math.sqrt(dx * dx + dy * dy);
  const angle = Math.atan2(dy, dx) * (180 / Math.PI);

  const laserLeft = dx / 2 - distance / 2;
  const laserTop = dy / 2 - 4; // 4 is half of height 8

  return (
    <Animated.View style={[styles.meteorContainer, { transform: [{ translateX: wordPos.x }, { translateY: wordPos.y }] }]}>
      
      {/* Tia phá huỷ (Destruction Beam) - Chỉ xuất hiện khi bắn trúng */}
      {isExploded && (
        <View style={styles.laserWrapper}>
          <View style={[styles.laserBeam, {
            width: distance,
            left: laserLeft,
            top: laserTop,
            transform: [
              { rotate: `${angle}deg` }
            ]
          }]} />
        </View>
      )}

      {/* Thiên thạch */}
      <View style={styles.meteorRock}>
        {isExploded ? (
          <Ionicons name="flame" size={64} color="#10B981" />
        ) : (
          <Ionicons name="planet" size={56} color="#8B5CF6" />
        )}
      </View>
      
      {/* Bảng thông tin */}
      <View style={[styles.infoPill, isExploded && styles.infoPillExploded]}>
        <Text style={[styles.hintText, isExploded && styles.hintTextExploded]}>{displayHint}</Text>
        <Text style={styles.meaningText}>{meaningVi}</Text>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  meteorContainer: {
    position: 'absolute',
    alignSelf: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  meteorRock: {
    marginBottom: 8,
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
  },
  infoPill: {
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#38BDF8',
    alignItems: 'center',
    minWidth: 120,
  },
  hintText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 22,
    letterSpacing: 2,
    marginBottom: 4,
  },
  meaningText: {
    color: '#38BDF8',
    fontSize: 14,
    fontWeight: '600',
  },
  laserWrapper: {
    position: 'absolute',
    top: 28,
    left: '50%',
    width: 0,
    height: 0,
    zIndex: -1,
  },
  laserBeam: {
    position: 'absolute',
    height: 8,
    backgroundColor: '#10B981',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 15,
  },
  infoPillExploded: {
    borderColor: '#10B981',
    backgroundColor: 'rgba(6, 78, 59, 0.8)',
  },
  hintTextExploded: {
    color: '#6EE7B7',
  }
});
