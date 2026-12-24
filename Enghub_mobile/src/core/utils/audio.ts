import { createAudioPlayer, setAudioModeAsync, type AudioPlayer, type AudioStatus } from 'expo-audio';
import * as Speech from 'expo-speech';
import { Platform } from 'react-native';
import { resolveMediaUrl } from './mediaUrl';

let activePlayer: AudioPlayer | null = null;
let activeWebAudio: HTMLAudioElement | null = null;
let playSeq = 0;

export async function configureAudioPlaybackMode(): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    await setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: false,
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

function cleanupNativePlayer(): void {
  if (activePlayer) {
    try {
      activePlayer.pause();
      activePlayer.remove();
    } catch {
      // ignore
    }
    activePlayer = null;
  }
}

export async function stopWordAudio(): Promise<void> {
  playSeq += 1;
  cleanupWebAudio();
  cleanupNativePlayer();
  try {
    await Speech.stop();
  } catch {
    // ignore
  }
}

export async function playWordAudio(audioUrl?: string | null, fallbackWord?: string): Promise<void> {
  const seq = ++playSeq;
  const fullUrl = resolveMediaUrl(audioUrl);

  cleanupWebAudio();
  cleanupNativePlayer();

  // Trên Web: gọi HTMLAudioElement đồng bộ trong click handler để giữ user gesture,
  // tránh lỗi Uncaught NotSupportedError và fallback TTS ngay khi URL hỏng.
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

  if (seq !== playSeq) return;

  if (!fullUrl) {
    speakNow(fallbackWord);
    return;
  }

  try {
    await configureAudioPlaybackMode();
    if (seq !== playSeq) return;

    const player = createAudioPlayer({ uri: fullUrl });
    activePlayer = player;
    player.volume = 1.0;

    let started = false;
    const loadTimeout = setTimeout(() => {
      if (!started && seq === playSeq && activePlayer === player && !player.isLoaded) {
        console.warn('[Audio] Timeout tải audio, fallback TTS:', fullUrl);
        cleanupNativePlayer();
        speakNow(fallbackWord);
      }
    }, 6000);

    player.addListener('playbackStatusUpdate', (status: AudioStatus) => {
      if (seq !== playSeq || activePlayer !== player) return;
      if (status.isLoaded) {
        started = true;
      }
      if (status.didJustFinish) {
        clearTimeout(loadTimeout);
        cleanupNativePlayer();
      }
    });

    player.play();
  } catch (err) {
    console.warn('[Audio] Lỗi phát audio, fallback TTS:', fullUrl, err);
    cleanupNativePlayer();
    if (seq === playSeq) {
      speakNow(fallbackWord);
    }
  }
}
