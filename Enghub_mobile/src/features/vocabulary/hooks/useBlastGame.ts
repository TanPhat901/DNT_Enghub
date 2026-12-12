import { useState, useRef, useEffect, useCallback } from 'react';
import { Animated, useWindowDimensions } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { VocabularyWord } from '@/src/features/vocabulary/api';

const HIGH_SCORE_KEY = 'enghub_blast_highscore';

export const useBlastGame = (words: VocabularyWord[], isLoading: boolean) => {
  const { height: screenHeight, width: screenWidth } = useWindowDimensions();
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [combo, setCombo] = useState(1);
  const [lives, setLives] = useState(3);
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  
  const [currentWord, setCurrentWord] = useState<VocabularyWord | null>(null);
  const [hintString, setHintString] = useState('');
  const [missingString, setMissingString] = useState('');
  const [isExploding, setIsExploding] = useState(false);
  
  const wordPos = useRef(new Animated.ValueXY({ x: 0, y: -50 })).current;
  const currentPos = useRef({ x: 0, y: 0 });
  
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load High Score on Mount
  useEffect(() => {
    AsyncStorage.getItem(HIGH_SCORE_KEY).then(val => {
      if (val) setHighScore(parseInt(val, 10));
    });
  }, []);

  // Update position ref
  useEffect(() => {
    const listener = wordPos.addListener((value) => {
      currentPos.current = value;
    });
    return () => {
      wordPos.removeListener(listener);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [wordPos]);

  // Auto start when words are loaded
  useEffect(() => {
    if (!isLoading && words.length > 0 && !isPlaying && !gameOver && lives === 3) {
      startGame();
    }
  }, [isLoading, words]);

  const startGame = useCallback(() => {
    setScore(0);
    setCombo(1);
    setLives(3);
    setGameOver(false);
    setIsPlaying(true);
    spawnWord(0);
  }, [words]);

  const saveHighScore = async (finalScore: number) => {
    if (finalScore > highScore) {
      setHighScore(finalScore);
      await AsyncStorage.setItem(HIGH_SCORE_KEY, finalScore.toString());
    }
  };

  const spawnWord = useCallback((currentScore: number) => {
    setIsExploding(false);
    if (!words || words.length === 0) return;
    const randomWord = words[Math.floor(Math.random() * words.length)];
    setCurrentWord(randomWord);

    // Tạo hint (chỉ giấu 1-3 ký tự liên tiếp)
    const wordStr = randomWord.word;
    const hideLen = Math.max(1, Math.min(2, Math.floor(wordStr.length / 3))); // Giấu 1-2 ký tự cho dễ
    const startIdx = Math.floor(Math.random() * (wordStr.length - hideLen + 1));
    const missing = wordStr.substring(startIdx, startIdx + hideLen);
    
    const hintArray = wordStr.split('');
    for (let i = startIdx; i < startIdx + hideLen; i++) {
        hintArray[i] = '_';
    }
    const hint = hintArray.join(' ');
    
    setMissingString(missing);
    setHintString(hint);
    
    // Element mặc định ở giữa màn hình (translateX = 0)
    wordPos.setValue({ x: 0, y: -50 });
    
    // Difficulty Scaling: Base duration is 5000ms per segment (total 20s).
    const difficultyMultiplier = Math.max(0.4, Math.pow(0.9, Math.floor(currentScore / 50)));
    const segmentDuration = 5000 * difficultyMultiplier;

    // Tính khoảng an toàn X (từ -screenWidth/2 + 80 đến screenWidth/2 - 80)
    const halfW = screenWidth / 2;
    const getSafeX = () => (Math.random() * Math.max(0, screenWidth - 160)) - (halfW - 80);

    Animated.sequence([
      Animated.timing(wordPos, {
        toValue: { x: getSafeX(), y: screenHeight * 0.15 },
        duration: segmentDuration,
        useNativeDriver: true,
      }),
      Animated.timing(wordPos, {
        toValue: { x: getSafeX(), y: screenHeight * 0.3 },
        duration: segmentDuration,
        useNativeDriver: true,
      }),
      Animated.timing(wordPos, {
        toValue: { x: getSafeX(), y: screenHeight * 0.45 },
        duration: segmentDuration,
        useNativeDriver: true,
      }),
      Animated.timing(wordPos, {
        toValue: { x: getSafeX(), y: screenHeight * 0.6 }, // Kết thúc ở ngay mép phần gõ chữ
        duration: segmentDuration,
        useNativeDriver: true,
      })
    ]).start(({ finished }) => {
      if (finished) {
        handleMiss();
      }
    });
  }, [words, wordPos, screenHeight, screenWidth]);

  const handleMiss = useCallback(() => {
    setCombo(1); // Reset combo
    setLives((prev) => {
      const newLives = prev - 1;
      if (newLives <= 0) {
        setGameOver(true);
        setIsPlaying(false);
        saveHighScore(score);
        return 0;
      }
      return newLives;
    });
    
    if (lives > 1) { // Will be checking old state, so strictly > 1 means newLives >= 1
      timeoutRef.current = setTimeout(() => spawnWord(score), 500);
    }
  }, [lives, score, spawnWord]);

  const handleSubmit = useCallback((text: string) => {
    if (!currentWord || gameOver || isExploding) return;
    
    if (text.trim().toLowerCase() === missingString.toLowerCase()) {
      wordPos.stopAnimation();
      setIsExploding(true);
      
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        // Calculate Score with Combo
        const points = 10 * combo;
        const newScore = score + points;
        
        setScore(newScore);
        setCombo(c => c + 1); // Tăng combo
        
        spawnWord(newScore);
      }, 1000); // Tăng thời gian dừng lại sau khi bắn trúng lên 1 giây để xem hiệu ứng
      
      return true; // Trả về true nếu gõ đúng để clear Input
    }
    return false;
  }, [currentWord, gameOver, isExploding, missingString, combo, score, spawnWord, wordPos]);

  return {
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
  };
};
