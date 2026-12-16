import { useState, useEffect, useCallback } from 'react';
import { getTests, Test } from './api';

export function useTestCatalog() {
  const [tests, setTests] = useState<Test[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchTests = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await getTests(0, 50); // Fetch top 50 tests
      setTests(data.content);
    } catch (e) {
      console.error("Lỗi khi tải danh sách đề thi:", e);
      // Mock data if failed
      setTests([
        { id: 1, title: 'Đề thi thử TOEIC Format 2024 - Test 1', description: 'Đề thi chuẩn cấu trúc mới nhất', type: 'FULL', duration_minutes: 120, total_questions: 200 },
        { id: 2, title: 'Mini Test Reading Part 5', description: 'Ôn tập ngữ pháp Part 5', type: 'MINI', duration_minutes: 15, total_questions: 30 }
      ]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTests();
  }, [fetchTests]);

  return { tests, isLoading, refetch: fetchTests };
}
