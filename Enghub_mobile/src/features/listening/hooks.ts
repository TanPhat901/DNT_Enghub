import { useState, useEffect, useCallback } from 'react';
import { getListeningTests, getDictationSession, PublishedTest, ListeningDictationSession } from './api';

export function useListeningTests() {
  const [tests, setTests] = useState<PublishedTest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTests = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getListeningTests();
      setTests(Array.isArray(data) ? data : []);
    } catch (e: any) {
      console.error('Lỗi tải danh sách bài nghe:', e);
      setTests([]);
      setError('Không thể tải danh sách bài nghe từ máy chủ. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTests();
  }, [fetchTests]);

  return { tests, isLoading, error, refetch: fetchTests };
}

export function useDictationSession(testId: number, partNumber: number) {
  const [session, setSession] = useState<ListeningDictationSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSession = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await getDictationSession(testId, partNumber);
        setSession(data);
      } catch (e: any) {
        console.error('Lỗi tải phiên luyện nghe:', e);
        setSession(null);
        setError('Không thể tải dữ liệu luyện nghe từ máy chủ.');
      } finally {
        setIsLoading(false);
      }
    };

    if (testId && partNumber) {
      fetchSession();
    } else {
      setIsLoading(false);
    }
  }, [testId, partNumber]);

  return { session, isLoading, error };
}
