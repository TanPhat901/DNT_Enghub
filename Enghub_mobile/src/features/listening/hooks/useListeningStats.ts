import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STATS_KEY = 'enghub_listening_stats';

export interface ListeningStats {
  xp: number;
  currentStreak: number;
  bestStreak: number;
  totalListeningTime: number; // in seconds
  totalWordsDictated: number;
  totalCorrectWords: number;
}

const defaultStats: ListeningStats = {
  xp: 0,
  currentStreak: 0,
  bestStreak: 0,
  totalListeningTime: 0,
  totalWordsDictated: 0,
  totalCorrectWords: 0,
};

export const useListeningStats = () => {
  const [stats, setStats] = useState<ListeningStats>(defaultStats);
  const [startTime, setStartTime] = useState<number>(Date.now());

  useEffect(() => {
    loadStats();
    setStartTime(Date.now());
  }, []);

  const loadStats = async () => {
    try {
      const data = await AsyncStorage.getItem(STATS_KEY);
      if (data) {
        setStats(JSON.parse(data));
      }
    } catch (error) {
      console.error('Failed to load listening stats', error);
    }
  };

  const saveStats = async (newStats: ListeningStats) => {
    try {
      setStats(newStats);
      await AsyncStorage.setItem(STATS_KEY, JSON.stringify(newStats));
    } catch (error) {
      console.error('Failed to save listening stats', error);
    }
  };

  const updateSessionResult = async (accuracy: number, correctWords: number, totalWords: number) => {
    const timeSpent = Math.floor((Date.now() - startTime) / 1000);
    
    // Tính XP
    let gainedXp = correctWords * 2;
    if (accuracy === 100) gainedXp += 50; // Bonus perfect
    else if (accuracy >= 90) gainedXp += 20;

    // Tính Streak
    let newCurrentStreak = accuracy >= 80 ? stats.currentStreak + 1 : 0;
    let newBestStreak = Math.max(stats.bestStreak, newCurrentStreak);

    const newStats: ListeningStats = {
      xp: stats.xp + gainedXp,
      currentStreak: newCurrentStreak,
      bestStreak: newBestStreak,
      totalListeningTime: stats.totalListeningTime + timeSpent,
      totalWordsDictated: stats.totalWordsDictated + totalWords,
      totalCorrectWords: stats.totalCorrectWords + correctWords,
    };

    await saveStats(newStats);

    return { gainedXp, newCurrentStreak, timeSpent };
  };

  return {
    stats,
    updateSessionResult
  };
};
