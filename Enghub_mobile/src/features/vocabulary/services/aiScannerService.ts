import { VocabularyWord } from '../api';
import apiClient from '../../../core/api/apiClient';

export interface ScanResult {
  vocabulary: VocabularyWord[];
}

export const scanImageForVocabulary = async (base64Image: string): Promise<ScanResult> => {
  try {
    const response = await apiClient.post<VocabularyWord[]>('/mobile/ai/vocabulary/scan', {
      image: base64Image
    });
    
    return { vocabulary: response.data };
  } catch (error: any) {
    console.warn(`[AI Scanner] Error: ${error.message}`);
    throw new Error("Lỗi khi phân tích hình ảnh qua máy chủ. Vui lòng thử lại.");
  }
};

