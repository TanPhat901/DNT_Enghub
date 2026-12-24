import apiClient from '../../../core/api/apiClient';

export interface AiVocabInfo {
  word: string;
  meaning: string;
}

export interface AiReadingAnalysisData {
  translation: string;
  grammar: string;
  toeicClue: string;
  importantVocab: AiVocabInfo[];
  collocations: string[];
  paraphrases: string[];
}

export interface IAiReadingService {
  analyzeSentence(sentence: string, context?: string): Promise<AiReadingAnalysisData>;
  explainWord(word: string, sentenceContext?: string): Promise<any>;
}

export const AiReadingService: IAiReadingService = {
  async analyzeSentence(sentence: string, context?: string) {
    try {
      const response = await apiClient.post<AiReadingAnalysisData>('/mobile/ai/reading/analyze', {
        sentence,
        context
      });
      return response.data;
    } catch (error: any) {
      console.warn('[AiReadingService] analyzeSentence error:', error.message);
      throw new Error('Không thể phân tích câu qua máy chủ AI. Vui lòng thử lại.');
    }
  },

  async explainWord(word: string, sentenceContext?: string) {
    try {
      const response = await apiClient.post<any>('/mobile/ai/reading/explain', {
        word,
        sentenceContext
      });
      return response.data;
    } catch (error: any) {
      console.warn('[AiReadingService] explainWord error:', error.message);
      throw new Error('Không thể giải thích từ vựng qua máy chủ AI. Vui lòng thử lại.');
    }
  }
};

