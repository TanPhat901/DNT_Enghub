import { useState, useEffect } from 'react';
import { AiReadingService } from '../services/aiReadingService';
import * as Speech from 'expo-speech';

export const useWordExplainer = () => {
  const [isWordModalVisible, setIsWordModalVisible] = useState(false);
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [wordData, setWordData] = useState<any>(null);
  const [isLoadingWord, setIsLoadingWord] = useState(false);

  useEffect(() => {
    return () => {
      Speech.stop();
    };
  }, []);

  const explainWord = async (word: string, context?: string) => {
    // Xoá ký tự đặc biệt ở đầu/cuối từ
    const cleanWord = word.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, '');
    if (!cleanWord) return;

    setSelectedWord(cleanWord);
    setIsWordModalVisible(true);
    setIsLoadingWord(true);
    setWordData(null);

    try {
      const data = await AiReadingService.explainWord(cleanWord, context);
      setWordData(data);
    } catch (error) {
      console.error('Failed to explain word:', error);
    } finally {
      setIsLoadingWord(false);
    }
  };

  const closeWordModal = () => {
    setIsWordModalVisible(false);
    setSelectedWord(null);
    setWordData(null);
  };

  const playPronunciation = () => {
    if (selectedWord) {
      Speech.speak(selectedWord, { language: 'en-US', rate: 0.9 });
    }
  };

  return {
    isWordModalVisible,
    selectedWord,
    wordData,
    isLoadingWord,
    explainWord,
    closeWordModal,
    playPronunciation
  };
};
