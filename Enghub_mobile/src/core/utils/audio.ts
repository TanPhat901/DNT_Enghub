import { createAudioPlayer, setAudioModeAsync, type AudioPlayer, type AudioStatus } from 'expo-audio';
import * as Speech from 'expo-speech';
import { Platform } from 'react-native';
import { resolveMediaUrl } from './mediaUrl';

let activePlayer: AudioPlayer | null = null;
let activeWebUtterance: SpeechSynthesisUtterance | null = null;
let preloadedNativePlayer: { url: string; player: AudioPlayer } | null = null;
let audioModePromise: Promise<void> | null = null;
let playSeq = 0;

const failedUrls = new Set<string>();

export function configureAudioPlaybackMode(): Promise<void> {
  if (Platform.OS === 'web') return Promise.resolve();
  if (!audioModePromise) {
    audioModePromise = setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: false,
    }).catch((err) => {
      audioModePromise = null;
      console.warn('[Audio] Không thể cấu hình Audio mode:', err);
    });
  }
  return audioModePromise;
}

function pickEnglishVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (!voices || voices.length === 0) return null;
  return (
    voices.find((v) => v.lang.toLowerCase() === 'en-us') ||
    voices.find((v) => v.lang.toLowerCase().startsWith('en-')) ||
    voices.find((v) => v.lang.toLowerCase().startsWith('en')) ||
    voices.find((v) => v.default) ||
    voices[0]
  );
}

function speakOnWeb(text: string, seq: number): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    console.warn('[Audio] Trình duyệt không hỗ trợ Web Speech API');
    return;
  }

  const synth = window.speechSynthesis;

  const runUtterance = () => {
    if (seq !== playSeq) return;
    try {
      if (synth.paused) {
        synth.resume();
      }
      const utterance = new SpeechSynthesisUtterance(text);
      const voices = synth.getVoices();
      const voice = pickEnglishVoice(voices);
      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang;
      } else {
        utterance.lang = 'en-US';
      }
      utterance.rate = 0.9;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      utterance.onend = () => {
        if (activeWebUtterance === utterance) {
          activeWebUtterance = null;
        }
      };
      utterance.onerror = (ev) => {
        console.warn('[Audio] Web SpeechSynthesis error:', ev.error, text);
        if (activeWebUtterance === utterance) {
          activeWebUtterance = null;
        }
      };

      activeWebUtterance = utterance;
      synth.speak(utterance);
    } catch (err) {
      console.warn('[Audio] Không thể phát Web TTS:', err);
    }
  };

  const startSpeaking = () => {
    if (synth.getVoices().length === 0) {
      let triggered = false;
      const fireOnce = () => {
        if (triggered) return;
        triggered = true;
        synth.onvoiceschanged = null;
        runUtterance();
      };
      synth.onvoiceschanged = fireOnce;
      setTimeout(fireOnce, 150);
    } else {
      runUtterance();
    }
  };

  // Chromium/Edge nuốt utterance mới nếu gọi cancel() và speak() cùng 1 tick
  if (synth.speaking || synth.pending) {
    synth.cancel();
    setTimeout(startSpeaking, 60);
  } else {
    startSpeaking();
  }
}

function speakNow(word?: string, seq = playSeq): void {
  const text = word?.trim();
  if (!text) return;

  if (Platform.OS === 'web') {
    speakOnWeb(text, seq);
    return;
  }

  try {
    Speech.stop();
  } catch {
    // ignore
  }
  try {
    Speech.speak(text, {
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

export function preloadWordAudio(audioUrl?: string | null): void {
  if (Platform.OS === 'web') return;

  const fullUrl = resolveMediaUrl(audioUrl);
  if (!fullUrl || failedUrls.has(fullUrl)) return;

  void configureAudioPlaybackMode();
  if (preloadedNativePlayer?.url === fullUrl) return;
  if (preloadedNativePlayer) {
    try {
      preloadedNativePlayer.player.remove();
    } catch {
      // ignore
    }
    preloadedNativePlayer = null;
  }

  try {
    const player = createAudioPlayer({ uri: fullUrl });
    player.volume = 1.0;
    preloadedNativePlayer = { url: fullUrl, player };
  } catch {
    failedUrls.add(fullUrl);
  }
}

export async function stopWordAudio(): Promise<void> {
  playSeq += 1;
  cleanupNativePlayer();
  activeWebUtterance = null;
  if (preloadedNativePlayer) {
    try {
      preloadedNativePlayer.player.remove();
    } catch {
      // ignore
    }
    preloadedNativePlayer = null;
  }
  try {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }
    } else {
      await Speech.stop();
    }
  } catch {
    // ignore
  }
}

export async function playWordAudio(audioUrl?: string | null, fallbackWord?: string): Promise<void> {
  const seq = ++playSeq;

  // Trên Web: dùng trực tiếp Web Speech API cho từ vựng để phát tức thì và tránh NotSupportedError
  if (Platform.OS === 'web') {
    speakNow(fallbackWord, seq);
    return;
  }

  const fullUrl = resolveMediaUrl(audioUrl);
  cleanupNativePlayer();

  if (!fullUrl || failedUrls.has(fullUrl)) {
    speakNow(fallbackWord, seq);
    return;
  }

  try {
    await configureAudioPlaybackMode();
    if (seq !== playSeq) return;

    let player: AudioPlayer;
    if (preloadedNativePlayer?.url === fullUrl) {
      player = preloadedNativePlayer.player;
      preloadedNativePlayer = null;
      if (player.isLoaded) {
        await player.seekTo(0).catch(() => {});
      }
    } else {
      player = createAudioPlayer({ uri: fullUrl });
    }

    activePlayer = player;
    player.volume = 1.0;

    let started = player.isLoaded;
    const loadTimeout = setTimeout(() => {
      if (!started && seq === playSeq && activePlayer === player && !player.isLoaded) {
        failedUrls.add(fullUrl);
        console.warn('[Audio] Timeout tải audio, fallback TTS:', fullUrl);
        cleanupNativePlayer();
        speakNow(fallbackWord, seq);
      }
    }, 1500);

    player.addListener('playbackStatusUpdate', (status: AudioStatus) => {
      if (seq !== playSeq || activePlayer !== player) return;
      if (status.isLoaded) {
        started = true;
        clearTimeout(loadTimeout);
      }
      if (status.didJustFinish) {
        clearTimeout(loadTimeout);
        cleanupNativePlayer();
      }
    });

    player.play();
  } catch (err) {
    failedUrls.add(fullUrl);
    console.warn('[Audio] Lỗi phát audio, fallback TTS:', fullUrl, err);
    cleanupNativePlayer();
    if (seq === playSeq) {
      speakNow(fallbackWord, seq);
    }
  }
}
