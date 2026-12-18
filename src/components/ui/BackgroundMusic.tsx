'use client';

import { useEffect, useRef, useState } from 'react';
import { Music, VolumeX } from 'lucide-react';

export function BackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const enabledRef = useRef(true);
  const [enabled, setEnabled] = useState(true);

  // Autoplay immediately on page access; if the browser blocks it,
  // start on the very first touch/click/key anywhere.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.45;

    const savePos = () => {
      if (!audio.paused) {
        try {
          localStorage.setItem('ampf-music-position', String(audio.currentTime));
        } catch {}
      }
    };

    const tryPlay = () => {
      let p: Promise<void> | undefined;
      try {
        p = audio.play();
      } catch {
        p = undefined;
      }
      if (p) {
        p.then(() => {
          setEnabled(true);
          enabledRef.current = true;
          cleanup();
        }).catch(() => {});
      }
    };

    const events = ['pointerdown', 'touchstart', 'keydown', 'click', 'scroll'] as const;
    const cleanup = () => events.forEach((e) => window.removeEventListener(e, tryPlay));
    events.forEach((e) => window.addEventListener(e, tryPlay, { passive: true }));
    void tryPlay();

    // Save progress periodically and on exit so it resumes after refresh/reopen
    const save = setInterval(savePos, 500);
    const onHide = () => savePos();
    window.addEventListener('pagehide', onHide);
    window.addEventListener('beforeunload', onHide);

    // Pause when leaving the page (tab hidden), resume when back
    const onVisible = () => {
      if (document.visibilityState === 'hidden') {
        audio.pause();
      } else if (enabledRef.current) {
        try {
          audio.play()?.catch(() => {});
        } catch {}
      }
    };
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      savePos();
      cleanup();
      clearInterval(save);
      window.removeEventListener('pagehide', onHide);
      window.removeEventListener('beforeunload', onHide);
      document.removeEventListener('visibilitychange', onVisible);
      audio.pause();
    };
  }, []);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      try {
        audio.play()?.catch(() => {});
      } catch {}
      enabledRef.current = true;
      setEnabled(true);
    } else {
      try {
        audio.pause();
      } catch {}
      enabledRef.current = false;
      setEnabled(false);
    }
  };

  return (
    <>
      <audio ref={audioRef} src="/music.m4a" loop autoPlay preload="auto" />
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
    </>
  );
}
