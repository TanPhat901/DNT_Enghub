import { Audio } from 'expo-av';
import * as Speech from 'expo-speech';
import { Platform } from 'react-native';
import { resolveMediaUrl } from './mediaUrl';

let activeSound: Audio.Sound | null = null;
let playSeq = 0;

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

async function speakFallback(word?: string): Promise<void> {
  if (!word || !word.trim()) return;
  try {
    const speaking = await Speech.isSpeakingAsync().catch(() => false);
    if (speaking) {
      await Speech.stop();
    }
    Speech.speak(word.trim(), {
      language: 'en-US',
      rate: 0.9,
      pitch: 1.0,
      volume: 1.0,
      onError: (err) => {
        console.warn('[Audio] Speech TTS error:', err);
      },
    });
  } catch (err) {
    console.warn('[Audio] Không thể phát TTS:', err);
  }
}

export async function stopWordAudio(): Promise<void> {
  playSeq += 1;
  try {
    await Speech.stop();
  } catch {
    // ignore
  }
  if (activeSound) {
    const prev = activeSound;
    activeSound = null;
    await prev.unloadAsync().catch(() => {});
  }
}

export async function playWordAudio(audioUrl?: string | null, fallbackWord?: string): Promise<void> {
  const seq = ++playSeq;
  const fullUrl = resolveMediaUrl(audioUrl);

  try {
    await Speech.stop();
  } catch {
    // ignore
  }

  if (activeSound) {
    const prev = activeSound;
    activeSound = null;
    await prev.unloadAsync().catch(() => {});
  }

  if (seq !== playSeq) return;

  if (!fullUrl) {
    await speakFallback(fallbackWord);
    return;
  }

  try {
    await configureAudioPlaybackMode();
    if (seq !== playSeq) return;

    const { sound, status: initialStatus } = await Audio.Sound.createAsync(
      { uri: fullUrl },
      { shouldPlay: false, volume: 1.0 }
    );

    if (seq !== playSeq) {
      await sound.unloadAsync().catch(() => {});
      return;
    }

    if (!initialStatus.isLoaded) {
      await sound.unloadAsync().catch(() => {});
      await speakFallback(fallbackWord);
      return;
    }

    activeSound = sound;
    sound.setOnPlaybackStatusUpdate((status) => {
      if (status.isLoaded && status.didJustFinish) {
        if (activeSound === sound) activeSound = null;
        sound.unloadAsync().catch(() => {});
      } else if (!status.isLoaded && status.error) {
        console.warn('[Audio] Playback error, fallback TTS:', status.error, fullUrl);
        if (activeSound === sound) activeSound = null;
        sound.unloadAsync().catch(() => {});
        if (seq === playSeq) {
          void speakFallback(fallbackWord);
        }
      }
    });

    await sound.setVolumeAsync(1.0).catch(() => {});
    await sound.playAsync();
  } catch (err) {
    console.warn('[Audio] Lỗi phát audio, fallback TTS:', fullUrl, err);
    if (seq === playSeq) {
      await speakFallback(fallbackWord);
    }
  }
}
