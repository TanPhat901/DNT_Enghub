import { useState, useEffect, useRef, useCallback } from 'react';
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer, type AudioStatus } from 'expo-audio';
import { Platform } from 'react-native';
import { resolveMediaUrl } from '@/src/core/utils/mediaUrl';

export interface LoadAudioOptions {
  startMs?: number | null;
  endMs?: number | null;
}

const configureAudioMode = async () => {
  if (Platform.OS === 'web') return;
  try {
    await setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: false,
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

  const playerRef = useRef<AudioPlayer | null>(null);
  const subscriptionRef = useRef<{ remove: () => void } | null>(null);
  const loadSeqRef = useRef(0);
  const rateRef = useRef(1.0);
  const rangeRef = useRef<{ startMs: number; endMs: number | null }>({ startMs: 0, endMs: null });
  const lastSourceRef = useRef<{ url: string; options?: LoadAudioOptions } | null>(null);

  const releaseCurrentPlayer = useCallback(() => {
    if (subscriptionRef.current) {
      try {
        subscriptionRef.current.remove();
      } catch {
        // ignore
      }
      subscriptionRef.current = null;
    }
    if (playerRef.current) {
      try {
        playerRef.current.pause();
        playerRef.current.remove();
      } catch {
        // ignore
      }
      playerRef.current = null;
    }
  }, []);

  useEffect(() => {
    configureAudioMode();
    return () => {
      loadSeqRef.current += 1;
      releaseCurrentPlayer();
    };
  }, [releaseCurrentPlayer]);

  const loadAudio = useCallback(async (url: string, options?: LoadAudioOptions) => {
    const seq = ++loadSeqRef.current;
    lastSourceRef.current = { url, options };

    const startMs = Math.max(0, options?.startMs ?? 0);
    const endMs =
      options?.endMs != null && options.endMs > startMs ? options.endMs : null;
    rangeRef.current = { startMs, endMs };

    releaseCurrentPlayer();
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
      if (seq !== loadSeqRef.current) return;

      const player = createAudioPlayer({ uri: fullUrl }, { updateInterval: 200 });
      playerRef.current = player;

      if (rateRef.current !== 1.0) {
        try {
          player.setPlaybackRate(rateRef.current);
        } catch {
          // ignore
        }
      }

      let hasSeekedInitial = false;
      const sub = player.addListener('playbackStatusUpdate', (status: AudioStatus) => {
        if (seq !== loadSeqRef.current || playerRef.current !== player) return;

        const { startMs: rStart, endMs: rEnd } = rangeRef.current;
        const rawDurationMs = Math.round((status.duration || 0) * 1000);
        const currentTimeMs = Math.round((status.currentTime || 0) * 1000);

        if (status.isLoaded && !hasSeekedInitial) {
          hasSeekedInitial = true;
          if (rStart > 0) {
            player.seekTo(rStart / 1000).catch(() => {});
          }
        }

        const effectiveEnd = rEnd ?? rawDurationMs;
        const relDuration = Math.max(0, effectiveEnd - rStart);
        const relPos = Math.max(0, Math.min(currentTimeMs - rStart, relDuration || currentTimeMs));

        setDuration(relDuration);
        setPosition(relPos);
        setIsPlaying(status.playing);
        setIsBuffering(status.isBuffering && !status.isLoaded);
        if (status.isLoaded) {
          setIsReady(true);
        }

        if (rEnd !== null && status.playing && currentTimeMs >= rEnd) {
          player.pause();
          player.seekTo(rStart / 1000).catch(() => {});
          setIsPlaying(false);
          setPosition(0);
          return;
        }

        if (status.didJustFinish) {
          setIsPlaying(false);
          setPosition(0);
          player.seekTo(rStart / 1000).catch(() => {});
        }
      });

      subscriptionRef.current = sub;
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
  }, [releaseCurrentPlayer]);

  const retryAudio = useCallback(() => {
    if (lastSourceRef.current) {
      loadAudio(lastSourceRef.current.url, lastSourceRef.current.options);
    }
  }, [loadAudio]);

  const handlePlayPause = useCallback(async () => {
    const player = playerRef.current;
    if (!player || !isReady) return;

    try {
      setError(null);
      await configureAudioMode();

      if (player.playing) {
        player.pause();
        setIsPlaying(false);
        return;
      }

      const { startMs, endMs } = rangeRef.current;
      const currentMs = Math.round((player.currentTime || 0) * 1000);
      const totalMs = Math.round((player.duration || 0) * 1000);
      const effectiveEnd = endMs ?? totalMs;

      if (currentMs < startMs || (effectiveEnd > startMs && currentMs >= effectiveEnd - 200)) {
        await player.seekTo(startMs / 1000);
        setPosition(0);
      }

      player.play();
      setIsPlaying(true);
    } catch (err: any) {
      console.error('[useAudioPlayer] Lỗi phát audio:', err);
      setIsPlaying(false);
      setError('Không thể phát audio lúc này. Vui lòng thử lại.');
    }
  }, [isReady]);

  const seekTo = useCallback(async (relMillis: number) => {
    const player = playerRef.current;
    if (!player || !isReady) return;
    const { startMs, endMs } = rangeRef.current;
    const targetMs = endMs
      ? Math.min(Math.max(startMs + relMillis, startMs), endMs)
      : Math.max(startMs + relMillis, startMs);
    await player.seekTo(targetMs / 1000).catch(() => {});
    setPosition(Math.max(0, targetMs - startMs));
  }, [isReady]);

  const skipForward = useCallback(async () => {
    const nextPos = duration > 0 ? Math.min(position + 5000, duration) : position + 5000;
    await seekTo(nextPos);
  }, [duration, position, seekTo]);

  const skipBackward = useCallback(async () => {
    const nextPos = Math.max(position - 5000, 0);
    await seekTo(nextPos);
  }, [position, seekTo]);

  const changeSpeed = useCallback((newRate: number) => {
    rateRef.current = newRate;
    setRate(newRate);
    const player = playerRef.current;
    if (!player || !isReady) return;
    try {
      player.setPlaybackRate(newRate);
    } catch (err) {
      console.warn('[useAudioPlayer] Không hỗ trợ đổi tốc độ:', err);
    }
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
