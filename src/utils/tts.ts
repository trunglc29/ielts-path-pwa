import { trNow } from '../i18n/translations';

export interface SpeakOptions {
  rate?: number; // 0.75 | 1.0 | 1.15
  lang?: string;
  onEnd?: () => void;
  onError?: (msg: string) => void;
}

export function isTtsSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking(): void {
  if (isTtsSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function pickBestVoice(lang = 'en-US'): SpeechSynthesisVoice | null {
  if (!isTtsSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const langPrefix = lang.toLowerCase().slice(0, 2);
  const matching = voices.filter((v) => v.lang.toLowerCase().startsWith(langPrefix));
  if (!matching.length) return voices[0] ?? null;

  // Prefer natural / Google / Microsoft en-US or en-GB voices
  const preferred =
    matching.find((v) => /google us english|natural|samantha|aria|jenny/i.test(v.name)) ||
    matching.find((v) => v.lang.toLowerCase() === 'en-us') ||
    matching.find((v) => v.lang.toLowerCase() === 'en-gb') ||
    matching[0];

  return preferred ?? null;
}

export function speakText(text: string, options: SpeakOptions = {}): boolean {
  if (!isTtsSupported()) {
    options.onError?.(
      trNow(
        'Trình duyệt hiện tại không hỗ trợ phát âm Web Speech API.',
        'This browser does not support Web Speech API audio playback.'
      )
    );
    return false;
  }

  const trimmed = text.trim();
  if (!trimmed) return false;

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(trimmed);
  const lang = options.lang ?? 'en-US';
  utterance.lang = lang;
  utterance.rate = options.rate ?? 1.0;
  utterance.pitch = 1.0;

  const voice = pickBestVoice(lang);
  if (voice) utterance.voice = voice;

  utterance.onend = () => options.onEnd?.();
  utterance.onerror = () =>
    options.onError?.(
      trNow('Không phát được âm thanh TTS. Thử chạm lại nút nghe.', 'Could not play TTS audio. Try tapping the speaker again.')
    );

  window.speechSynthesis.speak(utterance);
  return true;
}
