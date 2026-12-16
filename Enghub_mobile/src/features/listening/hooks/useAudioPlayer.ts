import { useState, useEffect, useRef } from 'react';
import { Audio } from 'expo-av';
import { API_BASE_URL } from '@/src/core/api/apiClient';

const getAudioUrl = (url: string) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  const baseUrl = API_BASE_URL.replace(/\/enghub$/, ''); 
  return url.startsWith('/') ? `${baseUrl}${url}` : `${baseUrl}/${url}`;
};

export const useAudioPlayer = () => {
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rate, setRate] = useState(1.0);
  const soundRef = useRef<Audio.Sound | null>(null);

  useEffect(() => {
    Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
      shouldDuckAndroid: true,
    }).catch((err) => {
      console.warn('Không thể cấu hình Audio mode:', err);
    });
  }, []);

  const loadAudio = async (url: string) => {
    try {
      if (soundRef.current) {
        await soundRef.current.unloadAsync();
        soundRef.current = null;
      }
      setIsBuffering(true);
      setPosition(0);
      setDuration(0);
      
      const fullUrl = getAudioUrl(url);
      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: fullUrl },
        { shouldPlay: false, rate: rate, shouldCorrectPitch: true }
      );
      soundRef.current = newSound;
      setSound(newSound);
      
      newSound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded) {
          setPosition(status.positionMillis);
          setDuration(status.durationMillis || 0);
          setIsPlaying(status.isPlaying);
          setIsBuffering(status.isBuffering);
          if (status.didJustFinish) {
            setIsPlaying(false);
            newSound.setPositionAsync(0);
          }
        }
      });
    } catch (error) {
      console.error('Lỗi tải audio:', error);
      setIsBuffering(false);
    }
  };

  const handlePlayPause = async () => {
    if (!sound) return;
    if (isPlaying) {
      await sound.pauseAsync();
    } else {
      await sound.playAsync();
    }
  };

  const seekTo = async (millis: number) => {
    if (!sound) return;
    await sound.setPositionAsync(millis);
  };

  const skipForward = async () => {
    if (!sound) return;
    const newPos = Math.min(position + 5000, duration);
    await sound.setPositionAsync(newPos);
  };

  const skipBackward = async () => {
    if (!sound) return;
    const newPos = Math.max(position - 5000, 0);
    await sound.setPositionAsync(newPos);
  };

  const changeSpeed = async (newRate: number) => {
    if (!sound) return;
    setRate(newRate);
    await sound.setRateAsync(newRate, true);
  };

  useEffect(() => {
    return () => {
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, [sound]);

  return {
    loadAudio,
    handlePlayPause,
    seekTo,
    skipForward,
    skipBackward,
    changeSpeed,
    isPlaying,
    isBuffering,
    position,
    duration,
    rate
  };
};
