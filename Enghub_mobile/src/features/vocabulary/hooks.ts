import { useState, useCallback } from 'react';
import { getVocabularyTopics, getWordsByTopic, getDueWords, getProgress, learnWord, reviewWord, Topic, VocabularyWord } from './api';
import { getCustomWords } from './savedWordsStorage';
import { useFocusEffect } from 'expo-router';
import { API_BASE_URL } from '@/src/core/api/apiClient';

export function useTopics() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [dueWordsCount, setDueWordsCount] = useState(0);
  const [learnedCount, setLearnedCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTopicsAndStats = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const [topicsData, dueData, progressData] = await Promise.all([
        getVocabularyTopics(),
        getDueWords().catch(() => []), // Ignore error
        getProgress().catch(() => [])  // Ignore error
      ]);
      
      setTopics(topicsData);
      setDueWordsCount(dueData.length);
      setLearnedCount(progressData.length);
    } catch (e: any) {
      console.error("Lỗi khi tải topics:", e);
      // Phân loại lỗi để hiển thị thông báo rõ ràng
      if (e?.code === 'ECONNABORTED' || e?.message?.includes('timeout')) {
        setError(`Không thể kết nối đến server (timeout). Kiểm tra backend đang chạy tại: ${API_BASE_URL}`);
      } else if (e?.message?.includes('Network Error')) {
        setError(`Lỗi mạng. Kiểm tra kết nối WiFi và đảm bảo thiết bị cùng mạng với server.`);
      } else if (e?.response?.status === 401) {
        setError('Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.');
      } else {
        setError('Không thể tải dữ liệu. Vui lòng thử lại.');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchTopicsAndStats();
    }, [fetchTopicsAndStats])
  );

  return { topics, dueWordsCount, learnedCount, isLoading, error, refetch: fetchTopicsAndStats };
}

export function useWords(topicId?: number, mode?: string | string[]) {
  const [words, setWords] = useState<VocabularyWord[]>([]);
  const [learnedWordIds, setLearnedWordIds] = useState<Set<number>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState(false);

  const fetchWords = useCallback(async () => {
    try {
      setIsLoading(true);
      let data: VocabularyWord[] = [];
      let progressData: VocabularyWord[] = [];
      if (mode === 'review') {
        data = await getDueWords();
      } else if (topicId) {
        data = await getWordsByTopic(topicId);
      } else {
        // Fetch all words from all topics if no specific topicId is provided
        const topics = await getVocabularyTopics();
        if (topics && topics.length > 0) {
          const promises = topics.map(t => getWordsByTopic(t.id));
          const results = await Promise.all(promises);
          data = results.flat();
        }
      }

      // Fetch progress to know which words are learned
      if (topicId) {
        progressData = await getProgress().catch(() => []);
        const learnedIds = new Set(progressData.map(w => w.id));
        setLearnedWordIds(learnedIds);
      }

      // Gộp thêm các từ người dùng đã quét AI (lưu cục bộ trên thiết bị) khi xem tất cả / học
      if (mode !== 'review') {
        const customWords = await getCustomWords();
        if (customWords.length > 0) {
          const existingIds = new Set(data.map(w => w.id));
          const newCustoms = customWords.filter((w) => !existingIds.has(w.id));
          data = [...data, ...newCustoms];
        }
      }
      setWords(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }, [topicId, mode]);

  useFocusEffect(
    useCallback(() => {
      fetchWords();
    }, [fetchWords])
  );

  const handleLearn = async (wordId: number) => {
    try {
      setIsActionLoading(true);
      await learnWord(wordId);
    } catch (e) {
      console.warn(e);
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleReview = async (wordId: number, rating: 'AGAIN' | 'HARD' | 'GOOD' | 'EASY') => {
    try {
      setIsActionLoading(true);
      await reviewWord(wordId, rating);
    } catch (e) {
      console.warn(e);
    } finally {
      setIsActionLoading(false);
    }
  };

  return { words, learnedWordIds, isLoading, isActionLoading, handleLearn, handleReview };
}
