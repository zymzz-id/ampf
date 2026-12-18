'use client';

import { motion } from 'motion/react';
import { Check, AlertTriangle, X } from 'lucide-react';
import { SPRING_DEFAULT } from '@/lib/motion-presets';
import type { StepStatus, WizardStep } from '@/types/activation';

interface SegmentedStepperProps {
  currentStep: WizardStep;
  stepStatuses: Record<WizardStep, StepStatus>;
  onSelectStep: (step: WizardStep) => void;
}

const STEPS: { step: WizardStep; label: string; shortLabel: string }[] = [
  { step: 1, label: 'Magic Link', shortLabel: 'Link' },
  { step: 2, label: 'Verifikasi & Terapkan', shortLabel: 'Verifikasi' },
];

function StatusBadge({ status, step }: { status: StepStatus; step: WizardStep }) {
  if (status === 'success') {
    return (
      <span
        className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#34C759] dark:bg-[#30D158] text-white"
        aria-label={`Step ${step} completed`}
      >
        <Check className="h-3 w-3 stroke-[2.75]" aria-hidden="true" />
      </span>
    );
  }
  if (status === 'warning') {
    return (
      <span
        className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#FF9500] dark:bg-[#FF9F0A] text-white"
        aria-label={`Step ${step} warning`}
      >
        <AlertTriangle className="h-3 w-3 stroke-[2.5]" aria-hidden="true" />
      </span>
    );
  }
  if (status === 'error') {
    return (
      <span
        className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#FF3B30] dark:bg-[#FF453A] text-white"
        aria-label={`Step ${step} error`}
      >
        <X className="h-3 w-3 stroke-[2.75]" aria-hidden="true" />
      </span>
    );
  }
  return null;
}

export function SegmentedStepper({
  currentStep,
  stepStatuses,
  onSelectStep,
}: SegmentedStepperProps) {
  return (
    <nav
      aria-label="Activation steps"
      className="relative grid grid-cols-3 gap-1 rounded-2xl bg-black/[0.05] dark:bg-white/[0.07] p-1"
    >
      {STEPS.map(({ step, label, shortLabel }) => {
        const isActive = currentStep === step;
        const status = stepStatuses[step];
        // Step 2 terkunci sampai Step 1 sukses
        const locked = step > 1 && stepStatuses[1] !== 'success';
        const baseClass = 'tactile-press relative z-10 flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-2.5 py-2 text-[0.8125rem] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD60A] dark:focus-visible:ring-[#FFD60A]';
        const stateClass = locked
          ? 'cursor-not-allowed opacity-40 text-[#6E6E73] dark:text-[#98989D]'
          : 'cursor-pointer ' + (isActive
            ? 'text-[#1C1C1E] dark:text-[#F5F5F7]'
            : 'text-[#6E6E73] hover:text-[#1C1C1E] dark:text-[#98989D] dark:hover:text-[#F5F5F7]');
        return (
          <button
            key={step}
            type="button"
            disabled={locked}
            onClick={() => onSelectStep(step)}
            aria-current={isActive ? 'step' : undefined}
            className={baseClass + ' ' + stateClass}
          >
            {isActive && (
              <motion.span
                layoutId="active-step-pill"
                transition={SPRING_DEFAULT}
                className="absolute inset-0 -z-10 rounded-xl bg-white dark:bg-[#2C2C2E] shadow-[0_2px_8px_rgba(0,0,0,0.08)] dark:shadow-[0_2px_10px_rgba(0,0,0,0.45)]"
              />
            )}
            <StatusBadge status={status} step={step} />
            <span className="hidden sm:inline">{label}</span>
            <span className="sm:hidden">{shortLabel}</span>
          </button>
        );
      })}
    </nav>
  );
}
