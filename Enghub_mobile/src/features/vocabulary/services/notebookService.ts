import AsyncStorage from '@react-native-async-storage/async-storage';
import { AiContextSentence } from './aiContextService';

const NOTEBOOK_KEY = 'enghub_ai_notebook';

export const saveToNotebook = async (sentence: AiContextSentence): Promise<void> => {
  try {
    const data = await AsyncStorage.getItem(NOTEBOOK_KEY);
    const sentences: AiContextSentence[] = data ? JSON.parse(data) : [];
    
    // Check if already saved
    if (!sentences.find(s => s.id === sentence.id)) {
      sentences.push(sentence);
      await AsyncStorage.setItem(NOTEBOOK_KEY, JSON.stringify(sentences));
    }
  } catch (error) {
    console.error('Lỗi khi lưu vào Notebook', error);
  }
};

export const removeFromNotebook = async (sentenceId: string): Promise<void> => {
  try {
    const data = await AsyncStorage.getItem(NOTEBOOK_KEY);
    if (!data) return;
    let sentences: AiContextSentence[] = JSON.parse(data);
    sentences = sentences.filter(s => s.id !== sentenceId);
    await AsyncStorage.setItem(NOTEBOOK_KEY, JSON.stringify(sentences));
  } catch (error) {
    console.error('Lỗi khi xoá khỏi Notebook', error);
  }
};

export const getNotebookSentences = async (): Promise<AiContextSentence[]> => {
  try {
    const data = await AsyncStorage.getItem(NOTEBOOK_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Lỗi khi lấy dữ liệu Notebook', error);
    return [];
  }
};

export const isSavedInNotebook = async (sentenceId: string): Promise<boolean> => {
  const sentences = await getNotebookSentences();
  return !!sentences.find(s => s.id === sentenceId);
};
