import { useState } from 'react';
import { AiReadingService, AiReadingAnalysisData } from '../services/aiReadingService';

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
    } catch (error) {
      console.error('Failed to analyze sentence:', error);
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
