import apiClient from '../../../core/api/apiClient';
import {
  AiWritingEvaluation,
  AiTranslationEvaluation,
  AiGeneratedTopic,
  WritingTopic,
} from '../types';

export const AiWritingService = {
  async evaluateWriting(topic: WritingTopic, content: string): Promise<AiWritingEvaluation> {
    try {
      const response = await apiClient.post<AiWritingEvaluation>('/mobile/ai/writing/evaluate', {
        topic,
        content
      });
      return response.data;
    } catch (error: any) {
      console.warn(`[AiWritingService] evaluateWriting error: ${error.message}`);
      throw new Error("Lỗi khi chấm điểm bài viết qua máy chủ.");
    }
  },

  async evaluateTranslationViToEn(sourceText: string, translatedText: string): Promise<AiTranslationEvaluation> {
    try {
      const response = await apiClient.post<AiTranslationEvaluation>('/mobile/ai/writing/evaluate-translation-vi-en', {
        sourceText,
        translatedText
      });
      return response.data;
    } catch (error: any) {
      console.warn(`[AiWritingService] evaluateTranslationViToEn error: ${error.message}`);
      throw new Error("Lỗi khi chấm điểm bài dịch qua máy chủ.");
    }
  },

  async evaluateTranslationEnToVi(sourceText: string, translatedText: string): Promise<AiTranslationEvaluation> {
    try {
      const response = await apiClient.post<AiTranslationEvaluation>('/mobile/ai/writing/evaluate-translation-en-vi', {
        sourceText,
        translatedText
      });
      return response.data;
    } catch (error: any) {
      console.warn(`[AiWritingService] evaluateTranslationEnToVi error: ${error.message}`);
      throw new Error("Lỗi khi chấm điểm bài dịch qua máy chủ.");
    }
  },

  async generateTopic(difficulty: string, category: string, type: string): Promise<AiGeneratedTopic> {
    try {
      const response = await apiClient.post<AiGeneratedTopic>('/mobile/ai/writing/generate-topic', {
        difficulty,
        category,
        type
      });
      return response.data;
    } catch (error: any) {
      console.warn(`[AiWritingService] generateTopic error: ${error.message}`);
      throw new Error("Lỗi khi tạo đề bài qua máy chủ.");
    }
  }
};

