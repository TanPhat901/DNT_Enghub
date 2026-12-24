import AsyncStorage from '@react-native-async-storage/async-storage';
import { VocabularyWord } from './api';

const SAVED_WORDS_KEY = 'enghub_saved_words';
const CUSTOM_WORDS_KEY = 'enghub_custom_words';

export const getSavedWordIds = async (): Promise<number[]> => {
  try {
    const data = await AsyncStorage.getItem(SAVED_WORDS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const saveWordId = async (id: number): Promise<void> => {
  try {
    const saved = await getSavedWordIds();
    if (!saved.includes(id)) {
      saved.push(id);
      await AsyncStorage.setItem(SAVED_WORDS_KEY, JSON.stringify(saved));
    }
  } catch (e) {
    console.error('Error saving word', e);
  }
};

export const unsaveWordId = async (id: number): Promise<void> => {
  try {
    const saved = await getSavedWordIds();
    await AsyncStorage.setItem(
      SAVED_WORDS_KEY,
      JSON.stringify(saved.filter(wordId => wordId !== id))
    );
  } catch (e) {
    console.error('Error unsaving word', e);
  }
};

export const isWordSaved = async (id: number): Promise<boolean> => {
  const saved = await getSavedWordIds();
  return saved.includes(id);
};

export const getCustomWords = async (): Promise<VocabularyWord[]> => {
  try {
    const data = await AsyncStorage.getItem(CUSTOM_WORDS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const saveCustomWord = async (word: VocabularyWord): Promise<void> => {
  try {
    const customWords = await getCustomWords();
    const exists = customWords.find(w => w.word.toLowerCase() === word.word.toLowerCase());
    if (!exists) {
      customWords.push(word);
      await AsyncStorage.setItem(CUSTOM_WORDS_KEY, JSON.stringify(customWords));
      await saveWordId(word.id);
    }
  } catch (e) {
    console.error('Error saving custom word', e);
  }
};

