import apiClient from '@/src/core/api/apiClient';
import { ApiResponse } from '@/src/features/auth/api';

export interface ReadingVocabularyHint {
  id: number;
  word: string;
  meaning_vi: string;
  part_of_speech?: string;
  passage_id?: number;
}

export interface Passage {
  id: number;
  title?: string;
  content_en: string;
  content_vi?: string;
  media_url?: string;
}

export interface ReadingLesson {
  id: number;
  title: string;
  title_vi: string;
  difficulty: string;
  reading_type?: 'SINGLE' | 'DOUBLE' | 'TRIPLE' | string;
  test_title?: string;
  group_order?: number;
  passage_count?: number;
  passages?: Passage[];
  vocabulary_hints?: ReadingVocabularyHint[];
}

// --- Reading API ---
export const getReadingLessons = async (): Promise<ReadingLesson[]> => {
  const response = await apiClient.get<ApiResponse<ReadingLesson[]>>('/reading-lessons');
  return response.data.result;
};

export const getReadingLessonDetail = async (lessonId: number): Promise<ReadingLesson> => {
  const response = await apiClient.get<ApiResponse<ReadingLesson>>(`/reading-lessons/${lessonId}`);
  return response.data.result;
};
