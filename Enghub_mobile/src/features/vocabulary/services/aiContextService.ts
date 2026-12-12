import apiClient from '../../../core/api/apiClient';

export type ContextType = "conversation" | "work" | "study" | "daily";

export interface AiContextSentence {
  id: string;
  type: ContextType;
  en: string;
  vi: string;
  explanation: string;
  wordHighlight: string;
}

export interface IAiContextService {
  generateContexts(
    word: string,
    meaningVi: string
  ): Promise<AiContextSentence[]>;
}

export const AiContextService: IAiContextService = {
  async generateContexts(word, meaningVi) {
    try {
      const response = await apiClient.post<any[]>('/mobile/ai/vocabulary/context', {
        word,
        meaningVi
      });
      
      const data = response.data;
      
      return data.map((item: any) => ({
        id: item.type + "_" + Math.random().toString(36).substring(2, 10),
        type: item.type,
        en: item.en,
        vi: item.vi,
        explanation: item.explanation,
        wordHighlight: item.wordHighlight,
      }));
    } catch (error: any) {
      console.warn(`[AiContextService] Error: ${error.message}`, error.response?.status, error.response?.data);
      throw new Error("Lỗi khi tạo ngữ cảnh qua máy chủ. Vui lòng thử lại.");
    }
  },
};

