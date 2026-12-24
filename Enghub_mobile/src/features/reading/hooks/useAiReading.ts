import { useState } from 'react';
import { AiReadingService, AiReadingAnalysisData } from '../services/aiReadingService';
import { showAlert } from '@/src/core/utils/alert';

export const useAiReading = () => {
  const [isExplainerVisible, setIsExplainerVisible] = useState(false);
  const [selectedSentence, setSelectedSentence] = useState<string | null>(null);
  const [analysisData, setAnalysisData] = useState<AiReadingAnalysisData | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const analyzeSentence = async (sentence: string) => {
    setSelectedSentence(sentence);
    setIsExplainerVisible(true);
    setIsAnalyzing(true);
    setAnalysisData(null);
    try {
      const data = await AiReadingService.analyzeSentence(sentence);
      setAnalysisData(data);
    } catch (error: any) {
      console.error('Failed to analyze sentence:', error);
      showAlert('Lỗi AI', error?.message || 'Không thể phân tích câu. Vui lòng thử lại.');
      setIsExplainerVisible(false);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const closeExplainer = () => {
    setIsExplainerVisible(false);
    setSelectedSentence(null);
    setAnalysisData(null);
  };

  return {
    isExplainerVisible,
    selectedSentence,
    analysisData,
    isAnalyzing,
    analyzeSentence,
    closeExplainer
  };
};
