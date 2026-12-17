'use client';

import { motion, AnimatePresence } from 'motion/react';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Info,
  X,
} from 'lucide-react';
import { SPRING_DEFAULT } from '@/lib/motion-presets';
import type { FeedbackBanner, WizardStep } from '@/types/activation';

interface StatusBannerProps {
  feedback: FeedbackBanner | null;
  onDismiss: () => void;
  onAction?: (targetStep: WizardStep) => void;
}

const STYLE_MAP: Record<
  FeedbackBanner['type'],
  {
    container: string;
    iconColor: string;
    Icon: typeof Info;
  }
> = {
  status: {
    container:
      'bg-[#FFD60A]/10 border-[#FFD60A]/25 text-[#1C1C1E] dark:bg-[#FFD60A]/15 dark:border-[#FFD60A]/30 dark:text-[#F5F5F7]',
    iconColor: 'text-[#FFD60A] dark:text-[#FFD60A]',
    Icon: Info,
  },
  completion: {
    container:
      'bg-[#34C759]/12 border-[#34C759]/30 text-[#1C1C1E] dark:bg-[#30D158]/15 dark:border-[#30D158]/30 dark:text-[#F5F5F7]',
    iconColor: 'text-[#34C759] dark:text-[#30D158]',
    Icon: CheckCircle2,
  },
  warning: {
    container:
      'bg-[#FF9500]/12 border-[#FF9500]/30 text-[#1C1C1E] dark:bg-[#FF9F0A]/15 dark:border-[#FF9F0A]/30 dark:text-[#F5F5F7]',
    iconColor: 'text-[#FF9500] dark:text-[#FF9F0A]',
    Icon: AlertTriangle,
  },
  error: {
    container:
      'bg-[#FF3B30]/12 border-[#FF3B30]/30 text-[#1C1C1E] dark:bg-[#FF453A]/15 dark:border-[#FF453A]/30 dark:text-[#F5F5F7]',
    iconColor: 'text-[#FF3B30] dark:text-[#FF453A]',
    Icon: XCircle,
  },
};

export function StatusBanner({
  feedback,
  onDismiss,
  onAction,
}: StatusBannerProps) {
  return (
    <AnimatePresence initial={false} mode="popLayout">
      {feedback && (
        <motion.div
          key={`${feedback.type}-${feedback.title}-${feedback.message}`}
          initial={{ opacity: 0, y: -8, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6, scale: 0.98 }}
          transition={SPRING_DEFAULT}
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`rounded-2xl border px-4 py-3.5 ${STYLE_MAP[feedback.type].container}`}
        >
          {(() => {
            const { Icon, iconColor } = STYLE_MAP[feedback.type];
            return (
              <div className="flex items-start gap-3">
                <Icon
                  className={`mt-0.5 h-5 w-5 shrink-0 ${iconColor}`}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[0.875rem] font-semibold leading-snug">
                    {feedback.title}
                  </p>
                  <p className="mt-0.5 text-[0.8125rem] leading-relaxed text-[#6E6E73] dark:text-[#98989D]">
                    {feedback.message}
                  </p>
                  {feedback.action && onAction && (
                    <button
                      type="button"
                      onClick={() => onAction(feedback.action!.targetStep)}
                      className="tactile-press mt-2 inline-flex min-h-[36px] items-center rounded-xl bg-black/[0.06] hover:bg-black/[0.1] dark:bg-white/[0.12] dark:hover:bg-white/[0.18] px-3 py-1.5 text-[0.8125rem] font-semibold text-[#1C1C1E] dark:text-[#F5F5F7] cursor-pointer"
                    >
                      {feedback.action.label}
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onDismiss}
                  aria-label="Dismiss message"
                  className="tactile-press -mr-1 -mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[#6E6E73] hover:bg-black/[0.06] dark:text-[#98989D] dark:hover:bg-white/[0.1] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            );
          })()}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
