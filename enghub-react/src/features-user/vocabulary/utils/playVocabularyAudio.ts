let activeAudio: HTMLAudioElement | null = null;
let activeUtterance: SpeechSynthesisUtterance | null = null;
let playSeq = 0;

function cleanupAudio(): void {
  if (activeAudio) {
    activeAudio.onended = null;
    activeAudio.onerror = null;
    activeAudio.pause();
    activeAudio.removeAttribute('src');
    activeAudio.load();
    activeAudio = null;
  }
}

export function speakVocabularyWord(text?: string | null, seq = playSeq): void {
  const trimmed = text?.trim();
  if (!trimmed || typeof window === 'undefined' || !('speechSynthesis' in window)) return;

  const synth = window.speechSynthesis;
  const run = () => {
    if (seq !== playSeq) return;
    if (synth.paused) synth.resume();
    const utterance = new SpeechSynthesisUtterance(trimmed);
    utterance.lang = 'en-US';
    utterance.rate = 0.9;
    utterance.volume = 1.0;
    utterance.onend = () => {
      if (activeUtterance === utterance) activeUtterance = null;
    };
    utterance.onerror = () => {
      if (activeUtterance === utterance) activeUtterance = null;
    };
    activeUtterance = utterance;
    synth.speak(utterance);
  };

  if (synth.speaking || synth.pending) {
    synth.cancel();
    setTimeout(run, 50);
  } else {
    run();
  }
}

function normalizeUrl(rawUrl?: string | null): string {
  const trimmed = rawUrl?.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('//')) return `https:${trimmed}`;
  return trimmed;
}

export function playVocabularyAudio(url?: string | null, wordText?: string | null): void {
  const seq = ++playSeq;
  cleanupAudio();

  const normalized = normalizeUrl(url);
  if (!normalized || typeof window === 'undefined' || typeof window.Audio === 'undefined') {
    speakVocabularyWord(wordText, seq);
    return;
  }

  const audio = new window.Audio();
  let fellBack = false;
  const fallback = () => {
    if (fellBack || seq !== playSeq) return;
    fellBack = true;
    if (activeAudio === audio) cleanupAudio();
    speakVocabularyWord(wordText, seq);
  };

  activeAudio = audio;
  audio.preload = 'auto';
  audio.onended = () => {
    if (activeAudio === audio) cleanupAudio();
  };
  audio.onerror = fallback;
  audio.src = normalized;

  const playPromise = audio.play();
  if (playPromise && typeof playPromise.catch === 'function') {
    playPromise.catch(fallback);
  }
}
