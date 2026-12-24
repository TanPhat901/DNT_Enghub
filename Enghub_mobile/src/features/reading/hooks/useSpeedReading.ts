import { useState, useEffect, useRef } from 'react';

export const useSpeedReading = (totalSentences: number) => {
  const [isSpeedReadingActive, setIsSpeedReadingActive] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [wpm, setWpm] = useState(150);
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState(-1);
  
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const calculateDuration = (sentence: string, wpmRate: number) => {
    const wordCount = sentence.split(/\s+/).length || 1;
    // (wordCount / wpm) * 60 = seconds -> * 1000 = ms
    return (wordCount / wpmRate) * 60 * 1000;
  };

  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const toggleSpeedReading = () => {
    setIsSpeedReadingActive(!isSpeedReadingActive);
    if (isSpeedReadingActive) {
      setIsPlaying(false);
      setCurrentSentenceIndex(-1);
      clearTimer();
    } else {
      setCurrentSentenceIndex(0);
    }
  };

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  // Logic tự động nhảy câu
  // Lưu ý: Phần này cần nhận câu hiện tại từ Component để tính toán chính xác,
  // nhưng do Component render ra danh sách, ta có thể phơi bày một hàm callback
  // cho phép Component thông báo tiến độ, hoặc Hook này chỉ phát ra tín hiệu `onNext`.

  return {
    isSpeedReadingActive,
    toggleSpeedReading,
    isPlaying,
    handlePlayPause,
    wpm,
    setWpm,
    currentSentenceIndex,
    setCurrentSentenceIndex,
    calculateDuration,
    clearTimer
  };
};
