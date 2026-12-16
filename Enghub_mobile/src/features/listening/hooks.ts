import { useState, useEffect } from 'react';
import { getListeningTests, getDictationSession, PublishedTest, ListeningDictationSession } from './api';

export function useListeningTests() {
  const [tests, setTests] = useState<PublishedTest[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchTests = async () => {
      try {
        setIsLoading(true);
        const mockTests = [
          { id: 1, title: 'ETS 2024 Test 1', description: 'Đề thi thực tế ETS 2024', totalQuestions: 100, durationMinutes: 45 },
          { id: 2, title: 'ETS 2024 Test 2', description: 'Đề thi thực tế ETS 2024', totalQuestions: 100, durationMinutes: 45 }
        ];
        try {
          const data = await getListeningTests();
          setTests(data.length > 0 ? data : mockTests);
        } catch (e) {
          setTests(mockTests);
        }
      } finally {
        setIsLoading(false);
      }
    };
    fetchTests();
  }, []);

  return { tests, isLoading };
}

export function useDictationSession(testId: number, partNumber: number) {
  const [session, setSession] = useState<ListeningDictationSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSession = async () => {
      try {
        setIsLoading(true);
        try {
          const data = await getDictationSession(testId, partNumber);
          setSession(data);
        } catch (e) {
          // Mock data in case API fails
          setSession({
            test_id: testId,
            part_id: `part-${partNumber}`,
            part_number: partNumber,
            title: 'Mock Dictation',
            part_name: `Part ${partNumber}`,
            instruction: 'Listen and read the transcript carefully.',
            groups: [
              {
                id: 1,
                title: 'Group 1',
                group_order: 1,
                question_numbers: [1],
                sentences: [
                  {
                    id: 's1', speaker: 'Man', text: 'He is looking at the monitor.', translation: 'Anh ấy đang nhìn vào màn hình.',
                    audio_url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', // Reliable Sample audio
                    start_ms: 0, end_ms: 2000, order_index: 0, completed: false, hint_levels: []
                  }
                ]
              }
            ]
          });
        }
      } finally {
        setIsLoading(false);
      }
    };
    
    if (testId && partNumber) {
      fetchSession();
    }
  }, [testId, partNumber]);

  return { session, isLoading };
}
