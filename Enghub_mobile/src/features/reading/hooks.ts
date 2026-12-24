import { useState, useEffect, useCallback } from 'react';
import { getReadingLessons, getReadingLessonDetail, ReadingLesson } from './api';

export function useReadingLessons() {
  const [lessons, setLessons] = useState<ReadingLesson[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLessons = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getReadingLessons();
      setLessons(Array.isArray(data) ? data : []);
    } catch (e: any) {
      console.error('Lỗi tải danh sách bài đọc:', e);
      setLessons([]);
      setError('Không thể tải danh sách bài đọc từ máy chủ. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLessons();
  }, [fetchLessons]);

  return { lessons, isLoading, error, refetch: fetchLessons };
}

export function useReadingDetail(lessonId: number) {
  const [lesson, setLesson] = useState<ReadingLesson | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await getReadingLessonDetail(lessonId);
        setLesson(data);
      } catch (e: any) {
        console.error('Lỗi tải chi tiết bài đọc:', e);
        setLesson(null);
        setError('Không thể tải nội dung bài đọc từ máy chủ.');
      } finally {
        setIsLoading(false);
      }
    };
    if (lessonId) {
      fetchDetail();
    } else {
      setIsLoading(false);
    }
  }, [lessonId]);

  return { lesson, isLoading, error };
}
