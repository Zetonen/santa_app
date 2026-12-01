"use client";

import { useEffect, useState } from "react";
import { VOICE_PLAY_EVENT, VOICE_STOP_EVENT } from "./BackgroundMusic";

const notifyVoice = (type: string): void => {
  window.dispatchEvent(new Event(type));
};

interface QuoteBlockProps {
  quote: string | null | undefined;
  voiceUrl: string | null | undefined;
  /**
   * Викликається, коли посилання на голосове не грає (могло прострочитись — діє 12 год).
   * Має отримати свіже посилання (через /auth/refresh) і повернути його, або null.
   */
  onVoiceExpired: () => Promise<string | null>;
}

const blockquoteClass =
  "p-2.5 bg-[#ffffff80] text-[#333] border-l-5 border-l-yellow-500";

/**
 * Правило показу:
 * 1. Є voiceUrl → тільки плеєр (навіть якщо є текст).
 * 2. voiceUrl немає, є quote → текст.
 * 3. Нічого немає → нічого.
 * Якщо плеєр видав error: один раз оновлюємо посилання; якщо й нове не грає → quote (якщо є).
 */
export default function QuoteBlock({ quote, voiceUrl, onVoiceExpired }: QuoteBlockProps) {
  const [refreshTried, setRefreshTried] = useState(false);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  // плеєр зник (уйшли зі сторінки, заміна посилання, фолбек) — повертаємо музику
  useEffect(() => () => notifyVoice(VOICE_STOP_EVENT), [voiceUrl]);

  const textQuote = quote ? (
    <blockquote className={blockquoteClass}>«{quote}»</blockquote>
  ) : null;

  if (!voiceUrl) return textQuote;

  if (failedUrl === voiceUrl) {
    return (
      textQuote ?? (
        <p className="text-[#C53A3A]">Не вдалося відтворити голосове 😢</p>
      )
    );
  }

  const handleError = async () => {
    notifyVoice(VOICE_STOP_EVENT);
    const brokenUrl = voiceUrl;
    if (refreshTried) {
      setFailedUrl(brokenUrl);
      return;
    }
    setRefreshTried(true);
    try {
      const freshUrl = await onVoiceExpired();
      // те саме посилання (або його нема) — повторна спроба нічого не дасть
      if (!freshUrl || freshUrl === brokenUrl) setFailedUrl(brokenUrl);
    } catch (error) {
      console.error("Voice URL refresh failed:", error);
      setFailedUrl(brokenUrl);
    }
  };

  return (
    <div className={blockquoteClass}>
      <audio
        key={voiceUrl}
        controls
        preload="none"
        src={voiceUrl}
        className="w-full"
        onError={handleError}
        onPlay={() => notifyVoice(VOICE_PLAY_EVENT)}
        onPause={() => notifyVoice(VOICE_STOP_EVENT)}
        onEnded={() => notifyVoice(VOICE_STOP_EVENT)}
        // успішно заграло — наступне прострочення знову має право на рефреш
        onPlaying={() => setRefreshTried(false)}
      />
    </div>
  );
}
