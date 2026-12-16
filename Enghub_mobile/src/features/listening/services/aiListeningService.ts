import apiClient from '../../../core/api/apiClient';

export interface AiListeningAnalysisData {
  translation: string;
  meaning: string;
  grammar: string;
  reasoning: string;
  keyWords: { word: string; meaning: string }[];
  collocations: string[];
  synonyms: string[];
  antonyms: string[];
  examples: string[];
}

export interface IAiListeningService {
  analyzeSentence(
    sentence: string
  ): Promise<AiListeningAnalysisData>;
}

const createListeningFallback = (
  sentence: string
): AiListeningAnalysisData => {
  return {
    translation: "Không thể kết nối máy chủ để dịch.",
    meaning: "AI hiện không khả dụng nên chưa thể phân tích ý nghĩa.",
    grammar: "AI hiện không khả dụng nên chưa thể phân tích ngữ pháp.",
    reasoning: "AI hiện không khả dụng nên chưa thể đưa ra lý do dùng câu.",
    keyWords: [],
    collocations: [],
    synonyms: [],
    antonyms: [],
    examples: [],
  };
};

export const AiListeningService: IAiListeningService = {
  async analyzeSentence(
    sentence: string
  ): Promise<AiListeningAnalysisData> {
    const normalizedSentence = sentence.trim();
    if (!normalizedSentence) {
      throw new Error("Câu cần phân tích không được để trống.");
    }

    try {
      const response = await apiClient.post<AiListeningAnalysisData>('/mobile/ai/listening/analyze', {
        sentence: normalizedSentence
      });
      return response.data;
    } catch (error: any) {
      const message = error instanceof Error ? error.message : "Lỗi không xác định";
      console.warn("[AiListeningService] Analyze fallback:", message);
      return createListeningFallback(normalizedSentence);
    }
  }
};

