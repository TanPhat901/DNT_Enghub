import apiClient from '@/src/core/api/apiClient';
import { ApiResponse } from '@/src/features/auth/api';

export interface ListeningPart {
  id: string;
  name: string;
  title: string;
  description: string;
  questionsCount: number;
  duration: number;
  progress: number;
  status: 'not_started' | 'in_progress' | 'completed';
  accent: string;
}

export const LISTENING_PARTS: ListeningPart[] = [
  {
    id: 'part-1',
    name: 'Part 1',
    title: 'Photographs',
    description: 'Nghe mô tả hình ảnh và luyện chép từng câu.',
    questionsCount: 6,
    duration: 480,
    progress: 0,
    status: 'not_started',
    accent: 'US',
  },
  {
    id: 'part-2',
    name: 'Part 2',
    title: 'Question-Response',
    description: 'Nghe hỏi đáp ngắn và luyện phản xạ câu trả lời.',
    questionsCount: 25,
    duration: 780,
    progress: 0,
    status: 'not_started',
    accent: 'US/UK',
  },
  {
    id: 'part-3',
    name: 'Part 3',
    title: 'Conversations',
    description: 'Luyện nghe hội thoại theo từng đoạn transcript.',
    questionsCount: 39,
    duration: 1200,
    progress: 0,
    status: 'not_started',
    accent: 'US/AU',
  },
  {
    id: 'part-4',
    name: 'Part 4',
    title: 'Short Talks',
    description: 'Luyện nghe bài nói ngắn, thông báo và voicemail.',
    questionsCount: 30,
    duration: 1080,
    progress: 0,
    status: 'not_started',
    accent: 'UK/AU',
  },
];

export interface PublishedTest {
  id: number;
  collectionId?: number;
  collectionName?: string;
  testNumber?: number;
  title: string;
  description: string;
  totalQuestions: number;
  durationMinutes: number;
  createdAt?: string;
}

export interface ListeningDictationSentence {
  id: string;
  speaker: string | null;
  text: string;
  translation: string | null;
  audio_url: string;
  start_ms: number | null;
  end_ms: number | null;
  order_index: number;
  completed: boolean;
  hint_levels: number[];
}

export interface ListeningDictationGroup {
  id: number;
  title: string;
  group_order: number;
  question_numbers: number[];
  sentences: ListeningDictationSentence[];
}

export type Sentence = ListeningDictationSentence;
export type Group = ListeningDictationGroup;

export interface ListeningDictationSession {
  test_id: number;
  part_id: string;
  part_number: number;
  title: string;
  part_name: string;
  instruction: string;
  groups: ListeningDictationGroup[];
}

export const getListeningTests = async (): Promise<PublishedTest[]> => {
  const response = await apiClient.get<ApiResponse<PublishedTest[]>>('/tests');
  // Backend returns result as PublishedTest[]
  return response.data.result;
};

export const getDictationSession = async (testId: number, partNumber: number): Promise<ListeningDictationSession> => {
  const response = await apiClient.get<ApiResponse<ListeningDictationSession>>(`/listening/tests/${testId}/parts/${partNumber}/dictation`);
  return response.data.result;
};
