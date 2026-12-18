'use client';

import { Activity } from 'lucide-react';
import { BackgroundMusic } from '@/components/ui/BackgroundMusic';

interface FloatingHeaderProps {
  logCount: number;
  isInspectorOpen: boolean;
  onToggleInspector: () => void;
}

export function FloatingHeader({
  logCount,
  isInspectorOpen,
  onToggleInspector,
}: FloatingHeaderProps) {
  return (
    <header className="sticky top-0 z-30 pt-3 px-4 sm:px-6">
      <div className="glass-surface header-glass relative mx-auto flex w-full max-w-3xl items-center justify-between gap-2 rounded-2xl px-3 py-2 sm:gap-3 sm:px-4 sm:py-2.5">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <img
            src="/logo.png"
            alt="AMPF logo"
            className="h-9 w-9 shrink-0 object-contain sm:h-10 sm:w-10"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="text-[0.9375rem] font-bold tracking-[-0.015em] text-[#F5F5F7] sm:text-[1rem]">
                AMPF <span className="text-white/35">— </span>
                <span className="animate-[rainbow-shift_3s_linear_infinite] bg-[linear-gradient(90deg,#ff4d4d,#ff9d00,#ffe600,#33ff57,#33c6ff,#b433ff,#ff4dd2,#ff4d4d)] bg-[length:200%_100%] bg-clip-text font-bold text-transparent">ZYMZZ</span>
                <span className="font-bold text-[#FFD60A]">PEDIA</span>
              </span>
            </div>
            <p className="truncate text-[0.6875rem] leading-tight text-[#c9b96a] sm:text-[0.75rem]">
              Alight Motion Premium Free
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <BackgroundMusic />
          <button
            type="button"
            onClick={onToggleInspector}
            aria-expanded={isInspectorOpen}
            aria-label="Toggle Activity Inspector"
            className={`tactile-press inline-flex min-h-[44px] items-center gap-2 rounded-2xl px-3.5 py-2 text-[0.8125rem] font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD60A] dark:focus-visible:ring-[#FFD60A] ${
              isInspectorOpen
                ? 'bg-[#FFD60A] text-[#1C1C1E] dark:bg-[#FFD60A]'
                : 'bg-black/[0.05] hover:bg-black/[0.09] dark:bg-white/[0.09] dark:hover:bg-white/[0.15] text-[#1C1C1E] dark:text-[#F5F5F7]'
            }`}
          >
            <Activity className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Activity</span>
            {logCount > 0 && (
              <span
                className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[0.75rem] font-bold ${
                  isInspectorOpen
                    ? 'bg-white/25 text-white'
                    : 'bg-[#FFD60A]/20 text-[#7a5c00] dark:bg-[#FFD60A]/25 dark:text-[#FFD60A]'
                }`}
              >
                {logCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
