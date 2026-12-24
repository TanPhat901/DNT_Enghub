import { useState, useEffect, useRef, useCallback } from 'react';
import { Audio, AVPlaybackStatus } from 'expo-av';
import { Platform } from 'react-native';
import { resolveMediaUrl } from '@/src/core/utils/mediaUrl';

export interface LoadAudioOptions {
  startMs?: number | null;
  endMs?: number | null;
}

const configureAudioMode = async () => {
  if (Platform.OS === 'web') return;
  try {
    await Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
      shouldDuckAndroid: true,
      playThroughEarpieceAndroid: false,
    });
  } catch (err) {
    console.warn('[useAudioPlayer] Không thể cấu hình Audio mode:', err);
  }
};

export const useAudioPlayer = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rate, setRate] = useState(1.0);

  const soundRef = useRef<Audio.Sound | null>(null);
  const loadSeqRef = useRef(0);
  const rateRef = useRef(1.0);
  const rangeRef = useRef<{ startMs: number; endMs: number | null }>({ startMs: 0, endMs: null });
  const lastSourceRef = useRef<{ url: string; options?: LoadAudioOptions } | null>(null);

  useEffect(() => {
    configureAudioMode();
    return () => {
      loadSeqRef.current += 1;
      if (soundRef.current) {
        soundRef.current.unloadAsync().catch(() => {});
        soundRef.current = null;
      }
    };
  }, []);

  const unloadCurrentSound = useCallback(async () => {
    const current = soundRef.current;
    soundRef.current = null;
    if (current) {
      try {
        await current.unloadAsync();
      } catch {
        // Ignore unload errors for already-released audio instances
      }
    }
  }, []);

  const loadAudio = useCallback(async (url: string, options?: LoadAudioOptions) => {
    const seq = ++loadSeqRef.current;
    lastSourceRef.current = { url, options };

    const startMs = Math.max(0, options?.startMs ?? 0);
    const endMs =
      options?.endMs != null && options.endMs > startMs ? options.endMs : null;
    rangeRef.current = { startMs, endMs };

    await unloadCurrentSound();
    if (seq !== loadSeqRef.current) return;

    setIsPlaying(false);
    setIsReady(false);
    setError(null);
    setPosition(0);
    setDuration(endMs ? endMs - startMs : 0);

    const fullUrl = resolveMediaUrl(url);
    if (!fullUrl) {
      setIsBuffering(false);
      setError('Bài nghe này chưa có đường dẫn audio.');
      return;
    }

    setIsBuffering(true);
    try {
      await configureAudioMode();

      const { sound: newSound, status: initialStatus } = await Audio.Sound.createAsync(
        { uri: fullUrl },
        { shouldPlay: false }
      );

      if (seq !== loadSeqRef.current) {
        await newSound.unloadAsync().catch(() => {});
        return;
      }

      soundRef.current = newSound;

      if (startMs > 0) {
        await newSound.setPositionAsync(startMs).catch(() => {});
      }

      if (rateRef.current !== 1.0) {
        await newSound.setRateAsync(rateRef.current, Platform.OS !== 'web').catch(() => {});
      }

      if (initialStatus.isLoaded) {
        const totalDuration = initialStatus.durationMillis || 0;
        const effectiveEnd = endMs ?? totalDuration;
        setDuration(Math.max(0, effectiveEnd - startMs));
        setIsReady(true);
      }

      newSound.setOnPlaybackStatusUpdate((status: AVPlaybackStatus) => {
        if (seq !== loadSeqRef.current) return;

        if (!status.isLoaded) {
          if (status.error) {
            console.error('[useAudioPlayer] Playback error:', status.error, fullUrl);
            setIsBuffering(false);
            setIsPlaying(false);
            setIsReady(false);
            setError('Không thể phát file audio. Vui lòng thử lại.');
          }
          return;
        }

        const { startMs: rStart, endMs: rEnd } = rangeRef.current;
        const rawDuration = status.durationMillis || 0;
        const effectiveEnd = rEnd ?? rawDuration;
        const relDuration = Math.max(0, effectiveEnd - rStart);
        const relPos = Math.max(0, Math.min(status.positionMillis - rStart, relDuration || status.positionMillis));

        setDuration(relDuration);
        setPosition(relPos);
        setIsPlaying(status.isPlaying);
        setIsBuffering(status.isBuffering);
        setIsReady(true);

        if (rEnd !== null && status.isPlaying && status.positionMillis >= rEnd) {
          newSound.pauseAsync().catch(() => {});
          newSound.setPositionAsync(rStart).catch(() => {});
          setIsPlaying(false);
          setPosition(0);
          return;
        }

        if (status.didJustFinish) {
          setIsPlaying(false);
          setPosition(0);
          newSound.setPositionAsync(rStart).catch(() => {});
        }
      });

      setIsBuffering(false);
      setIsReady(true);
    } catch (err: any) {
      if (seq !== loadSeqRef.current) return;
      console.error('[useAudioPlayer] Lỗi tải audio:', fullUrl, err);
      setIsBuffering(false);
      setIsReady(false);
      setIsPlaying(false);
      setError('Không thể tải file audio. Kiểm tra kết nối mạng hoặc đường dẫn audio.');
    }
  }, [unloadCurrentSound]);

  const retryAudio = useCallback(() => {
    if (lastSourceRef.current) {
      loadAudio(lastSourceRef.current.url, lastSourceRef.current.options);
    }
  }, [loadAudio]);

  const handlePlayPause = useCallback(async () => {
    const sound = soundRef.current;
    if (!sound || !isReady) return;

    try {
      setError(null);
      await configureAudioMode();

      const status = await sound.getStatusAsync();
      if (!status.isLoaded) {
        retryAudio();
        return;
      }

      if (status.isPlaying) {
        await sound.pauseAsync();
        setIsPlaying(false);
        return;
      }

      const { startMs, endMs } = rangeRef.current;
      const effectiveEnd = endMs ?? (status.durationMillis || 0);
      if (
        status.positionMillis < startMs ||
        (effectiveEnd > startMs && status.positionMillis >= effectiveEnd - 200)
      ) {
        await sound.setPositionAsync(startMs);
        setPosition(0);
      }

      await sound.playAsync();
      setIsPlaying(true);
    } catch (err: any) {
      console.error('[useAudioPlayer] Lỗi phát audio:', err);
      setIsPlaying(false);
      setError('Không thể phát audio lúc này. Vui lòng thử lại.');
    }
  }, [isReady, retryAudio]);

  const seekTo = useCallback(async (relMillis: number) => {
    const sound = soundRef.current;
    if (!sound || !isReady) return;
    const { startMs, endMs } = rangeRef.current;
    const target = endMs
      ? Math.min(Math.max(startMs + relMillis, startMs), endMs)
      : Math.max(startMs + relMillis, startMs);
    await sound.setPositionAsync(target).catch(() => {});
    setPosition(Math.max(0, target - startMs));
  }, [isReady]);

  const skipForward = useCallback(async () => {
    const nextPos = duration > 0 ? Math.min(position + 5000, duration) : position + 5000;
    await seekTo(nextPos);
  }, [duration, position, seekTo]);

  const skipBackward = useCallback(async () => {
    const nextPos = Math.max(position - 5000, 0);
    await seekTo(nextPos);
  }, [position, seekTo]);

  const changeSpeed = useCallback(async (newRate: number) => {
    rateRef.current = newRate;
    setRate(newRate);
    const sound = soundRef.current;
    if (!sound || !isReady) return;
    await sound.setRateAsync(newRate, Platform.OS !== 'web').catch((err) => {
      console.warn('[useAudioPlayer] Không hỗ trợ đổi tốc độ:', err);
    });
  }, [isReady]);

  return {
    loadAudio,
    retryAudio,
    handlePlayPause,
    seekTo,
    skipForward,
    skipBackward,
    changeSpeed,
    isPlaying,
    isBuffering,
    isReady,
    error,
    position,
    duration,
    rate,
  };
};
