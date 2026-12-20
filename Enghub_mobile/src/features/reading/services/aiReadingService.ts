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
      console.warn('Analyze Error, falling back to mock:', error.message);
      return {
        translation: "Không thể kết nối máy chủ để dịch.",
        grammar: '(Lỗi) Vui lòng thử lại sau.',
        toeicClue: '(Lỗi) Vui lòng thử lại sau.',
        importantVocab: [],
        collocations: [],
        paraphrases: []
      };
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
      console.warn('Explain Error, falling back to mock:', error.message);
      const isPhrase = word.includes(' ');
      return {
        word: word,
        pronunciation: isPhrase ? '' : `/${word}/`,
        partOfSpeech: isPhrase ? 'phrase' : 'vocabulary',
        meaning: "Không thể dịch (Lỗi máy chủ)",
        sentenceTranslation: sentenceContext ? `Câu gốc: "${sentenceContext}"` : null,
        example: isPhrase ? '' : `She always says: ${word}.`,
        collocations: [],
        synonyms: ['(đang cập nhật)'],
        antonyms: ['(đang cập nhật)'],
        aiUsage: `(Lỗi) Không thể kết nối tới máy chủ AI.`
      };
    }
  }
};

