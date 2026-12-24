import { useState, useEffect, useCallback } from 'react';
import { getTests, Test } from './api';

export function useTestCatalog() {
  const [tests, setTests] = useState<Test[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTests = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getTests(0, 50); // Fetch top 50 tests
      setTests(data.content || []);
    } catch (e) {
      console.error('Lỗi khi tải danh sách đề thi:', e);
      setTests([]);
      setError('Không thể tải danh sách đề thi từ máy chủ. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTests();
  }, [fetchTests]);

  return { tests, isLoading, error, refetch: fetchTests };
}
