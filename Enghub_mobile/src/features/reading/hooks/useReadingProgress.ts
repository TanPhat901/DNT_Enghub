import { useState, useEffect, useRef } from 'react';

export const useReadingProgress = (totalWords: number) => {
  const [progressPercent, setProgressPercent] = useState(0);
  const [timeSpentSec, setTimeSpentSec] = useState(0);
  const [currentWpm, setCurrentWpm] = useState(0);
  const [etaSec, setEtaSec] = useState(0);
  
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    // Bắt đầu đếm thời gian khi vào trang
    intervalRef.current = setInterval(() => {
      setTimeSpentSec(prev => prev + 1);
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  useEffect(() => {
    if (timeSpentSec > 0 && totalWords > 0) {
      const minutes = timeSpentSec / 60;
      // WPM giả định dựa trên % cuộn trang
      const wordsRead = Math.floor(totalWords * (progressPercent / 100));
      const wpm = minutes > 0 ? Math.round(wordsRead / minutes) : 0;
      setCurrentWpm(wpm);

      // Tính toán thời gian còn lại (ETA)
      const wordsLeft = totalWords - wordsRead;
      if (wpm > 0) {
        const eta = Math.round((wordsLeft / wpm) * 60);
        setEtaSec(eta);
      }
    }
  }, [timeSpentSec, progressPercent, totalWords]);

  const updateScrollProgress = (yOffset: number, contentHeight: number, viewHeight: number) => {
    if (contentHeight <= viewHeight) {
      setProgressPercent(100);
      return;
    }
    const maxOffset = contentHeight - viewHeight;
    const progress = Math.min(Math.max((yOffset / maxOffset) * 100, 0), 100);
    setProgressPercent(progress);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}m ${s}s`;
  };

  return {
    progressPercent: Math.round(progressPercent),
    timeSpentStr: formatTime(timeSpentSec),
    currentWpm,
    etaStr: formatTime(etaSec),
    updateScrollProgress
  };
};
