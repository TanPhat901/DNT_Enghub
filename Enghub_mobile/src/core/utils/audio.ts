import { Audio } from 'expo-av';
import * as Speech from 'expo-speech';
import { Platform } from 'react-native';
import { resolveMediaUrl } from './mediaUrl';

let activeSound: Audio.Sound | null = null;
let activeWebAudio: HTMLAudioElement | null = null;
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

function speakNow(word?: string): void {
  if (!word || !word.trim()) return;
  try {
    Speech.stop();
  } catch {
    // ignore
  }
  try {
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

function cleanupWebAudio(): void {
  if (activeWebAudio) {
    try {
      activeWebAudio.pause();
      activeWebAudio.removeAttribute('src');
      activeWebAudio.load();
    } catch {
      // ignore
    }
    activeWebAudio = null;
  }
}

export async function stopWordAudio(): Promise<void> {
  playSeq += 1;
  cleanupWebAudio();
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

  cleanupWebAudio();

  // Trên Web: gọi HTMLAudioElement đồng bộ trong click handler để giữ user gesture,
  // tránh lỗi Uncaught NotSupportedError từ expo-av và fallback TTS ngay khi URL hỏng.
  if (Platform.OS === 'web') {
    if (!fullUrl || typeof window === 'undefined' || typeof window.Audio === 'undefined') {
      speakNow(fallbackWord);
      return;
    }

    try {
      Speech.stop();
    } catch {
      // ignore
    }

    const webAudio = new window.Audio();
    let fellBack = false;
    const fallbackToTts = (reason?: unknown) => {
      if (fellBack || seq !== playSeq) return;
      fellBack = true;
      console.warn('[Audio] Web audio failed, fallback TTS:', fullUrl, reason);
      if (activeWebAudio === webAudio) {
        cleanupWebAudio();
      }
      speakNow(fallbackWord);
    };

    activeWebAudio = webAudio;
    webAudio.volume = 1.0;
    webAudio.preload = 'auto';
    webAudio.onended = () => {
      if (activeWebAudio === webAudio) {
        cleanupWebAudio();
      }
    };
    webAudio.onerror = () => fallbackToTts(webAudio.error?.message || 'media error');
    webAudio.src = fullUrl;

    const playPromise = webAudio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch((err) => fallbackToTts(err));
    }
    return;
  }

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
    speakNow(fallbackWord);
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
      speakNow(fallbackWord);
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
          speakNow(fallbackWord);
        }
      }
    });

    await sound.setVolumeAsync(1.0).catch(() => {});
    await sound.playAsync();
  } catch (err) {
    console.warn('[Audio] Lỗi phát audio, fallback TTS:', fullUrl, err);
    if (seq === playSeq) {
      speakNow(fallbackWord);
    }
  }
}
