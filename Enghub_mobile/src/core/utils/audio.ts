import { Audio } from 'expo-av';
import * as Speech from 'expo-speech';
import { Platform } from 'react-native';
import { resolveMediaUrl } from './mediaUrl';

let activeSound: Audio.Sound | null = null;

export async function configureAudioPlaybackMode(): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    await Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
      shouldDuckAndroid: true,
      playThroughEarpieceAndroid: false,
    });
  } catch (err) {
    console.warn('[Audio] Không thể cấu hình Audio mode:', err);
  }
}

export async function stopWordAudio(): Promise<void> {
  Speech.stop();
  if (activeSound) {
    const prev = activeSound;
    activeSound = null;
    await prev.unloadAsync().catch(() => {});
  }
}

export async function playWordAudio(audioUrl?: string | null, fallbackWord?: string): Promise<void> {
  const fullUrl = resolveMediaUrl(audioUrl);

  if (activeSound) {
    const prev = activeSound;
    activeSound = null;
    await prev.unloadAsync().catch(() => {});
  }

  if (!fullUrl) {
    if (fallbackWord) {
      Speech.speak(fallbackWord, { language: 'en-US', rate: 0.9 });
    }
    return;
  }

  try {
    await configureAudioPlaybackMode();
    const { sound } = await Audio.Sound.createAsync(
      { uri: fullUrl },
      { shouldPlay: false }
    );
    activeSound = sound;
    sound.setOnPlaybackStatusUpdate((status) => {
      if (status.isLoaded && status.didJustFinish) {
        if (activeSound === sound) activeSound = null;
        sound.unloadAsync().catch(() => {});
      } else if (!status.isLoaded && status.error) {
        console.warn('[Audio] Playback error, fallback TTS:', status.error, fullUrl);
        if (activeSound === sound) activeSound = null;
        sound.unloadAsync().catch(() => {});
        if (fallbackWord) {
          Speech.speak(fallbackWord, { language: 'en-US', rate: 0.9 });
        }
      }
    });
    await sound.playAsync();
  } catch (err) {
    console.warn('[Audio] Lỗi phát audio, fallback TTS:', fullUrl, err);
    if (fallbackWord) {
      Speech.speak(fallbackWord, { language: 'en-US', rate: 0.9 });
    }
  }
}
