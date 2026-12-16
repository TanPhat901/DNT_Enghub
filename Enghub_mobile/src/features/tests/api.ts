import apiClient from '@/src/core/api/apiClient';
import { ApiResponse } from '@/src/features/auth/api';

export interface Test {
  id: number;
  title: string;
  description: string;
  type: string;
  duration_minutes: number;
  total_questions: number;
}

export interface PageResponse<T> {
  content: T[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export const getTests = async (page = 0, size = 20): Promise<PageResponse<Test>> => {
  const response = await apiClient.get<ApiResponse<PageResponse<Test>>>(`/tests?page=${page}&size=${size}`);
  return response.data.result;
};
