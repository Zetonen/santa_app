"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

// Голосова цитата сигналізує через ці події, щоб музика не грала поверх неї.
export const VOICE_PLAY_EVENT = "santa:voice-play";
export const VOICE_STOP_EVENT = "santa:voice-stop";

export default function BackgroundMusic({ src }: { src: string }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const pathname = usePathname();
  // true, лише якщо музику зупинило голосове — тоді після нього її відновлюємо
  const pausedByVoiceRef = useRef(false);

  useEffect(() => {
    const onVoicePlay = () => {
      const audio = audioRef.current;
      if (!audio || audio.paused) return;
      audio.pause();
      pausedByVoiceRef.current = true;
      setIsPlaying(false);
    };
    const onVoiceStop = () => {
      if (!pausedByVoiceRef.current) return;
      pausedByVoiceRef.current = false;
      audioRef.current
        ?.play()
        .then(() => setIsPlaying(true))
        .catch(console.error);
    };

    window.addEventListener(VOICE_PLAY_EVENT, onVoicePlay);
    window.addEventListener(VOICE_STOP_EVENT, onVoiceStop);
    return () => {
      window.removeEventListener(VOICE_PLAY_EVENT, onVoicePlay);
      window.removeEventListener(VOICE_STOP_EVENT, onVoiceStop);
    };
  }, []);

  useEffect(() => {
    const tryPlay = async () => {
      if (audioRef.current) {
        audioRef.current.volume = 0.4;
        try {
          await audioRef.current.play();
          setIsPlaying(true);
        } catch (err) {
          console.log(
            "Autoplay blocked by browser, waiting for user interaction"
          );
          setIsPlaying(false);
        }
      }
    };

    tryPlay();
  }, [src, pathname]);

  const toggleMusic = () => {
    if (!audioRef.current) return;
    // ручне керування має пріоритет над автовідновленням після голосового
    pausedByVoiceRef.current = false;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch(console.error);
      setIsPlaying(true);
    }
  };

  return (
    <>
      {pathname === "/recipient" && (
        <>
          <audio
            id="xmas-audio-player"
            ref={audioRef}
            src={src}
            loop
            preload="auto"
          />

          <button
            onClick={toggleMusic}
            className="fixed bottom-12 right-4 z-50 p-3 bg-[#C53A3A] text-white rounded-full shadow-lg border-2 border-[#ffd700] hover:scale-110 transition-transform cursor-pointer flex items-center justify-center w-12 h-12"
            title={isPlaying ? "Вимкнути музику" : "Увімкнути музику"}
          >
            {isPlaying ? (
              <span>🔊</span>
            ) : (
              <span className="animate-pulse">🔇</span>
            )}
          </button>
        </>
      )}
    </>
  );
}
