import AsyncStorage from '@react-native-async-storage/async-storage';

const SAVED_WORDS_KEY = 'enghub_saved_words';

export const getSavedWordIds = async (): Promise<number[]> => {
  try {
    const data = await AsyncStorage.getItem(SAVED_WORDS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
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
    let saved = await getSavedWordIds();
    saved = saved.filter(wordId => wordId !== id);
    await AsyncStorage.setItem(SAVED_WORDS_KEY, JSON.stringify(saved));
  } catch (e) {
    console.error('Error unsaving word', e);
  }
};

export const isWordSaved = async (id: number): Promise<boolean> => {
  const saved = await getSavedWordIds();
  return saved.includes(id);
};

const CUSTOM_WORDS_KEY = 'enghub_custom_words';

export const getCustomWords = async (): Promise<any[]> => {
  try {
    const data = await AsyncStorage.getItem(CUSTOM_WORDS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
};

export const saveCustomWord = async (word: any): Promise<void> => {
  try {
    const customWords = await getCustomWords();
    const exists = customWords.find(w => w.word.toLowerCase() === word.word.toLowerCase());
    if (!exists) {
      customWords.push(word);
      await AsyncStorage.setItem(CUSTOM_WORDS_KEY, JSON.stringify(customWords));
      await saveWordId(word.id); // auto mark as saved
    }
  } catch (e) {
    console.error('Error saving custom word', e);
  }
};
