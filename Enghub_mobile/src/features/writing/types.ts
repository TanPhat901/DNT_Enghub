export interface AiWritingEvaluation {
  scores: {
    taskCompletion: number;
    grammar: number;
    vocabulary: number;
    coherence: number;
    naturalness: number;
    overall: number;
  };
  feedback: {
    strengths: string[];
    improvements: string[];
    overallComment: string;
  };
  errors: {
    originalText: string;
    errorType: string;
    explanation: string;
    correction: string;
  }[];
  sampleAnswer: string;
}

export interface AiTranslationEvaluation {
  accuracy: number;
  naturalness: number;
  grammar: number;
  overall: number;
  feedback: string;
  errors: {
    originalSegment: string;
    userTranslation: string;
    explanation: string;
    correction: string;
  }[];
  referenceTranslation: string;
}

export interface AiGeneratedTopic {
  title: string;
  situation: string;
  requirement: string;
  wordCount: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  suggestedVocabulary: string[];
  suggestedStructures: string[];
}

export interface WritingTopic {
  id: string;
  title: string;
  situation: string;
  requirement: string;
  wordCount: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  category: string;
  suggestedVocabulary?: string[];
  suggestedStructures?: string[];
}

export interface TranslationSentence {
  id: string;
  text: string;
  language: 'vi' | 'en';
  difficulty: 'Easy' | 'Medium' | 'Hard';
}
