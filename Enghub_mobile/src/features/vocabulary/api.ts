import apiClient from '@/src/core/api/apiClient';
import { ApiResponse } from '@/src/features/auth/api';

// --- Types ---
export interface Topic {
  id: number;
  name: string;
  description: string;
}

export interface VocabularyWord {
  id: number;
  word: string;
  meaning_vi: string;
  meaning_en: string;
  pronunciation: string;
  part_of_speech?: string;
  example_sentence_en: string;
  example_sentence_vi?: string;
  audio_url: string;
  context?: string;
  usage?: string;
}

export interface VocabularyResponse extends VocabularyWord {
  progress?: any;
}

// --- Vocabulary API ---
export const getVocabularyTopics = async (): Promise<Topic[]> => {
  console.log('[API Debug] GET /mobile/vocabulary/topics (Base URL:', apiClient.defaults.baseURL, ')');
  const response = await apiClient.get<ApiResponse<Topic[]>>('/mobile/vocabulary/topics');
  return response.data.result;
};

export const getWordsByTopic = async (topicId: number): Promise<VocabularyWord[]> => {
  console.log(`[API Debug] GET /mobile/vocabulary/topics/${topicId}/words (Base URL:`, apiClient.defaults.baseURL, ')');
  const response = await apiClient.get<ApiResponse<VocabularyWord[]>>(`/mobile/vocabulary/topics/${topicId}/words`);
  return response.data.result;
};

export const getDueWords = async (): Promise<VocabularyWord[]> => {
  const response = await apiClient.get<ApiResponse<VocabularyWord[]>>('/mobile/vocabulary/due');
  return response.data.result;
};

export const getProgress = async (): Promise<VocabularyWord[]> => {
  const response = await apiClient.get<ApiResponse<VocabularyWord[]>>('/mobile/vocabulary/progress');
  return response.data.result;
};

export const getVocabulary = async (vocabularyId: number): Promise<VocabularyResponse> => {
  console.log(`[API Debug] GET /mobile/vocabulary/${vocabularyId} (Base URL:`, apiClient.defaults.baseURL, ')');
  const response = await apiClient.get<ApiResponse<VocabularyResponse>>(`/mobile/vocabulary/${vocabularyId}`);
  return response.data.result;
};

export const learnWord = async (vocabularyId: number) => {
  const response = await apiClient.post<ApiResponse<any>>(`/mobile/vocabulary/${vocabularyId}/learn`);
  return response.data.result;
};

export const reviewWord = async (vocabularyId: number, rating: 'AGAIN' | 'HARD' | 'GOOD' | 'EASY') => {
  const response = await apiClient.post<ApiResponse<any>>(`/mobile/vocabulary/${vocabularyId}/review`, { rating });
  return response.data.result;
};

export const searchVocabulary = async (keyword: string): Promise<VocabularyResponse[]> => {
  const response = await apiClient.get<ApiResponse<VocabularyResponse[]>>(`/mobile/vocabulary/search`, {
    params: { keyword }
  });
  return response.data.result;
};
