import { useState, useEffect, useCallback } from 'react';
import { getVocabularyTopics, getWordsByTopic, getDueWords, getProgress, learnWord, reviewWord, Topic, VocabularyWord } from './api';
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

      // Mock fallback if empty
      if (!data || data.length === 0) {
        data = [
          { id: 1, word: 'Contract', pronunciation: '/ˈkɒntrækt/', meaning_en: 'A written or spoken agreement', meaning_vi: 'Hợp đồng', example_sentence_en: 'We signed a contract yesterday.', audio_url: '' },
          { id: 2, word: 'Meeting', pronunciation: '/ˈmiːtɪŋ/', meaning_en: 'An assembly of people for a particular purpose', meaning_vi: 'Cuộc họp', example_sentence_en: 'The meeting starts at 9 AM.', audio_url: '' },
          { id: 3, word: 'Abandon', pronunciation: '/əˈbæn.dən/', meaning_en: 'Cease to support or look after', meaning_vi: 'Từ bỏ', example_sentence_en: 'He abandoned his car.', audio_url: '' },
          { id: 4, word: 'Ability', pronunciation: '/əˈbɪl.ə.ti/', meaning_en: 'Talent, skill, or proficiency in a particular area', meaning_vi: 'Khả năng', example_sentence_en: 'She has the ability to learn quickly.', audio_url: '' },
          { id: 5, word: 'Abnormal', pronunciation: '/æbˈnɔː.məl/', meaning_en: 'Deviating from what is normal or usual', meaning_vi: 'Bất thường', example_sentence_en: 'The weather is abnormal for this time of year.', audio_url: '' },
          { id: 6, word: 'Agreement', pronunciation: '/əˈɡriː.mənt/', meaning_en: 'Harmony or accordance in opinion or feeling', meaning_vi: 'Thỏa thuận', example_sentence_en: 'We reached an agreement.', audio_url: '' },
          { id: 7, word: 'Assurance', pronunciation: '/əˈʃɔː.rəns/', meaning_en: 'A positive declaration intended to give confidence', meaning_vi: 'Sự đảm bảo', example_sentence_en: 'He gave me his assurance.', audio_url: '' },
          { id: 8, word: 'Resolve', pronunciation: '/rɪˈzɒlv/', meaning_en: 'Settle or find a solution to', meaning_vi: 'Giải quyết', example_sentence_en: 'We must resolve this issue.', audio_url: '' },
          { id: 9, word: 'Specific', pronunciation: '/spəˈsɪf.ɪk/', meaning_en: 'Clearly defined or identified', meaning_vi: 'Cụ thể', example_sentence_en: 'Can you be more specific?', audio_url: '' },
          { id: 10, word: 'Determine', pronunciation: '/dɪˈtɜː.mɪn/', meaning_en: 'Cause to occur in a particular way', meaning_vi: 'Xác định', example_sentence_en: 'We need to determine the cause.', audio_url: '' },
          { id: 11, word: 'Establish', pronunciation: '/ɪˈstæb.lɪʃ/', meaning_en: 'Set up on a firm or permanent basis', meaning_vi: 'Thành lập', example_sentence_en: 'The company was established in 1990.', audio_url: '' }
        ];
      }
      
      try {
        const { getCustomWords } = require('./mockSavedApi');
        const customWords = await getCustomWords();
        if (customWords && customWords.length > 0) {
          // Lọc trùng lặp
          const existingIds = new Set(data.map(w => w.id));
          const newCustoms = customWords.filter((w: VocabularyWord) => !existingIds.has(w.id));
          data = [...data, ...newCustoms];
        }
      } catch (err) {}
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
