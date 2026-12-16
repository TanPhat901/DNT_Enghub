import { useState, useMemo, useRef, useCallback } from 'react';
import { ListeningHintLevel, getIndexedTokens, getHiddenWordIndexes, normalizeWords } from '@/src/features/listening/utils';
import { Group, Sentence } from '@/src/features/listening/api';

export const useDictationLogic = (currentGroup?: Group) => {
  const [hintLevel, setHintLevel] = useState<ListeningHintLevel>(50);
  const [dictationAnswers, setDictationAnswers] = useState<Record<string, Record<number, string>>>({});
  const [dictationFullAnswer, setDictationFullAnswer] = useState<Record<string, string>>({});
  const [revealedWordIndexes, setRevealedWordIndexes] = useState<Record<string, Set<number>>>({});
  const [showResult, setShowResult] = useState(false);

  const resetDictation = useCallback(() => {
    setDictationAnswers({});
    setDictationFullAnswer({});
    setRevealedWordIndexes({});
    setShowResult(false);
  }, []);

  const handleInputChange = (sentenceId: string, wordIndex: number, text: string) => {
    setDictationAnswers(prev => ({
      ...prev,
      [sentenceId]: { ...(prev[sentenceId] || {}), [wordIndex]: text }
    }));
  };

  const handleFullInputChange = (sentenceId: string, text: string) => {
    setDictationFullAnswer(prev => ({ ...prev, [sentenceId]: text }));
  };

  const sentencesData = useMemo(() => {
    let totalTargetWords = 0;
    let totalCorrectWords = 0;
    let allAnswersVisible = true;
    let hasMissingCorrectWords = false;

    const data = currentGroup?.sentences?.map((sentence, index) => {
      const text = sentence.text || '';
      const indexedTokens = getIndexedTokens(text);
      const sentenceWords = indexedTokens
        .filter((item) => item.wordIndex !== null && item.normalized)
        .map((item) => item.normalized as string);
      
      const wordIndexesToHide = getHiddenWordIndexes(sentenceWords, hintLevel);
      const dictationTargetIndexes = hintLevel === 100
        ? sentenceWords.map((_, idx) => idx)
        : Array.from(wordIndexesToHide).sort((a, b) => a - b);
      
      const fullAnswerWords = normalizeWords(dictationFullAnswer[sentence.id] || '');
      const correctWordIndexes = new Set<number>();
      const answers = dictationAnswers[sentence.id] || {};
      
      dictationTargetIndexes.forEach((wordIndex, targetIndex) => {
        const answer = hintLevel === 100
          ? fullAnswerWords[targetIndex] || ''
          : normalizeWords(answers[wordIndex] || '')[0] || '';
        
        // Remove special chars for comparison
        const cleanAnswer = answer.toLowerCase().replace(/[^a-z0-9]/g, '');
        const cleanTarget = (sentenceWords[wordIndex] || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        
        if (cleanAnswer === cleanTarget && cleanTarget !== '') {
          correctWordIndexes.add(wordIndex);
        }
      });
      
      totalTargetWords += dictationTargetIndexes.length;
      totalCorrectWords += correctWordIndexes.size;
      
      const revealedSet = revealedWordIndexes[sentence.id] || new Set();
      const isAnswerVisible = dictationTargetIndexes.length > 0 
        && dictationTargetIndexes.every(idx => correctWordIndexes.has(idx) || revealedSet.has(idx));
      
      if (dictationTargetIndexes.length > 0 && !isAnswerVisible) {
        allAnswersVisible = false;
      }
      
      const nextWordIndex = dictationTargetIndexes.find((wordIndex) => (
        !correctWordIndexes.has(wordIndex) && !revealedSet.has(wordIndex)
      ));
      if (nextWordIndex !== undefined) {
        hasMissingCorrectWords = true;
      }

      return {
        sentence,
        index,
        indexedTokens,
        wordIndexesToHide,
        dictationTargetIndexes,
        correctWordIndexes,
        revealedSet,
        answers,
        isAnswerVisible,
        nextWordIndex
      };
    }) || [];

    if (totalTargetWords === 0) allAnswersVisible = true;
    const dictationAccuracy = totalTargetWords ? Math.round((totalCorrectWords / totalTargetWords) * 100) : 0;

    return {
      data,
      totalTargetWords,
      totalCorrectWords,
      allAnswersVisible,
      hasMissingCorrectWords,
      dictationAccuracy
    };
  }, [currentGroup, hintLevel, dictationAnswers, dictationFullAnswer, revealedWordIndexes]);

  const revealNextWord = useCallback(() => {
    for (const item of sentencesData.data) {
      if (item.nextWordIndex !== undefined) {
        setRevealedWordIndexes(prev => {
          const currentSet = new Set(prev[item.sentence.id] || []);
          currentSet.add(item.nextWordIndex!);
          return { ...prev, [item.sentence.id]: currentSet };
        });
        break; 
      }
    }
  }, [sentencesData.data]);

  const checkResults = useCallback(() => {
    setShowResult(true);
    if (sentencesData.dictationAccuracy < 100 && sentencesData.hasMissingCorrectWords) {
      revealNextWord();
    }
  }, [sentencesData, revealNextWord]);

  return {
    hintLevel,
    setHintLevel,
    dictationAnswers,
    dictationFullAnswer,
    showResult,
    sentencesData,
    handleInputChange,
    handleFullInputChange,
    resetDictation,
    revealNextWord,
    checkResults
  };
};
