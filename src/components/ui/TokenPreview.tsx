'use client';

import { useState } from 'react';
import { Check, Copy, KeyRound } from 'lucide-react';
import { maskToken } from '@/lib/sanitize';

interface TokenPreviewProps {
  token: string;
  label?: string;
}

export function TokenPreview({ token, label = 'Verified idToken' }: TokenPreviewProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(token);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable; silently ignore
    }
  }

  return (
    <div className="solid-input flex items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#34C759]/15 dark:bg-[#30D158]/20 text-[#34C759] dark:text-[#30D158]">
          <KeyRound className="h-4 w-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-[0.75rem] font-medium text-[#6E6E73] dark:text-[#98989D]">
            {label}
          </p>
          <p className="type-mono truncate text-[#1C1C1E] dark:text-[#F5F5F7]">
            {maskToken(token)}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={handleCopy}
        className="tactile-press inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl bg-black/[0.05] hover:bg-black/[0.09] dark:bg-white/[0.1] dark:hover:bg-white/[0.16] px-3 py-1.5 text-[0.8125rem] font-semibold text-[#1C1C1E] dark:text-[#F5F5F7] cursor-pointer"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-[#34C759] dark:text-[#30D158]" aria-hidden="true" />
            <span>Copied</span>
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Salin Token</span>
          </>
        )}
      </button>
    </div>
  );
}
