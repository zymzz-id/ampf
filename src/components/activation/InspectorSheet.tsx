'use client';

import { useEffect, useRef } from 'react';
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
} from 'motion/react';
import { Activity, CheckCircle2, Clock, Trash2, X, XCircle } from 'lucide-react';
import {
  SPRING_DEFAULT,
  SPRING_MOMENTUM,
  projectVelocity,
  rubberband,
} from '@/lib/motion-presets';
import type { ActivityLogEntry } from '@/types/activation';

interface InspectorSheetProps {
  isOpen: boolean;
  logs: ActivityLogEntry[];
  onClose: () => void;
  onClearLogs: () => void;
}

interface PointerSample {
  y: number;
  time: number;
}

export function InspectorSheet({
  isOpen,
  logs,
  onClose,
  onClearLogs,
}: InspectorSheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const y = useMotionValue(0);
  const draggingRef = useRef(false);
  const grabOffsetRef = useRef(0);
  const samplesRef = useRef<PointerSample[]>([]);

  useEffect(() => {
    if (isOpen) {
      y.set(0);
    }
  }, [isOpen, y]);

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (typeof window !== 'undefined' && window.innerWidth >= 768) return;
    const el = sheetRef.current;
    if (!el) return;

    el.setPointerCapture(e.pointerId);
    draggingRef.current = true;

    const currentY = y.get();
    grabOffsetRef.current = e.clientY - currentY;
    samplesRef.current = [{ y: currentY, time: performance.now() }];
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current) return;
    const el = sheetRef.current;
    const sheetHeight = el?.offsetHeight || 480;
    const rawY = e.clientY - grabOffsetRef.current;

    // Rubber-band when dragging past top boundary (y < 0)
    const nextY = rawY < 0 ? rubberband(rawY, sheetHeight, 0.55) : rawY;
    y.set(nextY);

    const now = performance.now();
    const nextSamples = [...samplesRef.current, { y: nextY, time: now }].slice(-5);
    samplesRef.current = nextSamples;
  }

  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current) return;
    draggingRef.current = false;

    const el = sheetRef.current;
    if (el && el.hasPointerCapture(e.pointerId)) {
      el.releasePointerCapture(e.pointerId);
    }

    const samples = samplesRef.current;
    let releaseVelocity = 0;
    if (samples.length >= 2) {
      const first = samples[0];
      const last = samples[samples.length - 1];
      const dtSeconds = (last.time - first.time) / 1000;
      if (dtSeconds > 0.001) {
        releaseVelocity = (last.y - first.y) / dtSeconds;
      }
    }

    const currentY = y.get();
    const sheetHeight = el?.offsetHeight || 480;
    const projectedY = currentY + projectVelocity(releaseVelocity);

    if (projectedY > sheetHeight * 0.35) {
      animate(y, sheetHeight + 40, {
        ...SPRING_MOMENTUM,
        velocity: releaseVelocity,
        onComplete: onClose,
      });
    } else {
      animate(y, 0, {
        ...SPRING_MOMENTUM,
        velocity: releaseVelocity,
      });
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Mobile-only subtle backdrop */}
          <motion.div
            key="inspector-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/25 md:hidden"
            aria-hidden="true"
          />

          {/* Desktop Right Side-Panel (>= 768px) */}
          <motion.aside
            key="inspector-desktop"
            aria-label="Activity Inspector"
            initial={{ x: 440, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 440, opacity: 0 }}
            transition={SPRING_DEFAULT}
            className="glass-heavy fixed right-4 top-20 bottom-4 z-50 hidden w-[420px] flex-col rounded-[28px] overflow-hidden md:flex"
          >
            <InspectorContent
              logs={logs}
              onClose={onClose}
              onClearLogs={onClearLogs}
            />
          </motion.aside>

          {/* Mobile Draggable Bottom Sheet (< 768px) */}
          <motion.aside
            ref={sheetRef}
            key="inspector-mobile"
            aria-label="Activity Inspector"
            style={{ y }}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={SPRING_MOMENTUM}
            className="glass-heavy sheet-surface fixed inset-x-0 bottom-0 z-50 flex max-h-[82dvh] flex-col rounded-t-[28px] overflow-hidden md:hidden"
          >
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="flex cursor-grab active:cursor-grabbing flex-col items-center pt-3 pb-2 touch-none"
            >
              <div className="h-1.5 w-10 rounded-full bg-black/20 dark:bg-white/25" />
            </div>
            <InspectorContent
              logs={logs}
              onClose={onClose}
              onClearLogs={onClearLogs}
            />
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function InspectorContent({
  logs,
  onClose,
  onClearLogs,
}: {
  logs: ActivityLogEntry[];
  onClose: () => void;
  onClearLogs: () => void;
}) {
  return (
    <>
      <div className="flex items-center justify-between gap-3 border-b border-black/[0.08] dark:border-white/[0.1] px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <Activity className="h-4 w-4 text-[#FFD60A] dark:text-[#FFD60A]" aria-hidden="true" />
          <h2 className="text-[0.9375rem] font-semibold text-[#1C1C1E] dark:text-[#F5F5F7]">
            Activity Inspector
          </h2>
          <span className="rounded-full bg-black/[0.06] dark:bg-white/[0.1] px-2 py-0.5 text-[0.75rem] font-semibold text-[#6E6E73] dark:text-[#98989D]">
            {logs.length}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {logs.length > 0 && (
            <button
              type="button"
              onClick={onClearLogs}
              aria-label="Clear activity logs"
              className="tactile-press inline-flex h-9 items-center gap-1 rounded-xl px-2.5 text-[0.75rem] font-semibold text-[#6E6E73] hover:bg-black/[0.06] hover:text-[#1C1C1E] dark:text-[#98989D] dark:hover:bg-white/[0.1] dark:hover:text-[#F5F5F7] cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Activity Inspector"
            className="tactile-press inline-flex h-9 w-9 items-center justify-center rounded-xl text-[#6E6E73] hover:bg-black/[0.06] hover:text-[#1C1C1E] dark:text-[#98989D] dark:hover:bg-white/[0.1] dark:hover:text-[#F5F5F7] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Activity className="h-8 w-8 text-[#6E6E73]/50 dark:text-[#98989D]/50" aria-hidden="true" />
            <p className="mt-3 text-[0.875rem] font-semibold text-[#1C1C1E] dark:text-[#F5F5F7]">
              No API activity yet
            </p>
            <p className="mt-1 max-w-[240px] text-[0.8125rem] text-[#6E6E73] dark:text-[#98989D]">
              Sanitized BFF request and response logs will appear here as you run each step.
            </p>
          </div>
        ) : (
          logs.map((entry) => (
            <div
              key={entry.id}
              className="solid-input rounded-2xl p-3.5 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  {entry.ok ? (
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-[#34C759] dark:text-[#30D158]"
                      aria-hidden="true"
                    />
                  ) : (
                    <XCircle
                      className="h-4 w-4 shrink-0 text-[#FF3B30] dark:text-[#FF453A]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="type-mono truncate font-semibold text-[#1C1C1E] dark:text-[#F5F5F7]">
                    {entry.endpoint.replace('/api/alight/', '')}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-2 text-[0.75rem]">
                  <span
                    className={`rounded-md px-1.5 py-0.5 font-semibold ${
                      entry.ok
                        ? 'bg-[#34C759]/15 text-[#34C759] dark:bg-[#30D158]/20 dark:text-[#30D158]'
                        : 'bg-[#FF3B30]/15 text-[#FF3B30] dark:bg-[#FF453A]/20 dark:text-[#FF453A]'
                    }`}
                  >
                    HTTP {entry.status}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#6E6E73] dark:text-[#98989D]">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {entry.durationMs}ms
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-[0.6875rem] font-semibold uppercase tracking-wider text-[#6E6E73] dark:text-[#98989D]">
                  Request (Sanitized)
                </p>
                <pre className="type-mono overflow-x-auto rounded-xl bg-black/[0.04] dark:bg-black/40 p-2 text-[0.75rem] text-[#1C1C1E] dark:text-[#F5F5F7]">
                  {JSON.stringify(entry.requestPreview, null, 2)}
                </pre>
              </div>

              <div className="space-y-1.5">
                <p className="text-[0.6875rem] font-semibold uppercase tracking-wider text-[#6E6E73] dark:text-[#98989D]">
                  Response (Sanitized)
                </p>
                <pre className="type-mono overflow-x-auto rounded-xl bg-black/[0.04] dark:bg-black/40 p-2 text-[0.75rem] text-[#1C1C1E] dark:text-[#F5F5F7]">
                  {JSON.stringify(entry.responsePreview, null, 2)}
                </pre>
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );
}
