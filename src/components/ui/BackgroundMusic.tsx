'use client';

import { useEffect, useRef, useState } from 'react';
import { Music, VolumeX } from 'lucide-react';

export function BackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const enabledRef = useRef(true);
  const [enabled, setEnabled] = useState(true);

  // Autoplay on open (falls back to first user interaction if the browser blocks it)
  useEffect(() => {
    const audio = new Audio('/music.m4a');
    audio.loop = true;
    audio.volume = 0.45;
    audioRef.current = audio;

    try {
      const saved = Number(localStorage.getItem('ampf-music-position') || '0');
      if (saved > 0 && Number.isFinite(saved)) audio.currentTime = saved;
    } catch {}

    void audio.play().then(() => setEnabled(true)).catch(() => {
      // Autoplay blocked by browser — start on first user interaction
      const kick = () => {
        audio.play().then(() => setEnabled(true)).catch(() => {});
      };
      window.addEventListener('pointerdown', kick, { once: true });
      window.addEventListener('keydown', kick, { once: true });
    });

    // Save progress periodically so it can resume after closing the page
    const save = setInterval(() => {
      if (!audio.paused) {
        try {
          localStorage.setItem('ampf-music-position', String(audio.currentTime));
        } catch {}
      }
    }, 1000);

    // Pause when leaving the page (tab hidden), resume when back
    const onVisible = () => {
      if (document.visibilityState === 'hidden') {
        audio.pause();
      } else if (enabledRef.current) {
        audio.play().catch(() => {});
      }
    };
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      clearInterval(save);
      document.removeEventListener('visibilitychange', onVisible);
      audio.pause();
    };
  }, []);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play().catch(() => {});
      enabledRef.current = true;
      setEnabled(true);
    } else {
      audio.pause();
      enabledRef.current = false;
      setEnabled(false);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={enabled ? 'Matikan lagu' : 'Putar lagu'}
      className="tactile-press flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-white/[0.08] text-[#F5F5F7] hover:bg-white/15"
    >
      {enabled ? (
        <Music className="h-4 w-4" aria-hidden="true" />
      ) : (
        <VolumeX className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );
}
