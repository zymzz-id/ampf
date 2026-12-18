'use client';

import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

interface TactileButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  loading?: boolean;
  loadingLabel?: string;
  children: ReactNode;
}

export function TactileButton({
  variant = 'primary',
  loading = false,
  loadingLabel,
  children,
  className = '',
  disabled,
  type = 'button',
  ...props
}: TactileButtonProps) {
  const base =
    'tactile-press inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[0.9375rem] font-semibold tracking-[-0.01em] min-h-[44px] cursor-pointer disabled:cursor-not-allowed disabled:opacity-55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD60A] dark:focus-visible:ring-[#FFD60A] focus-visible:ring-offset-2 focus-visible:ring-offset-transparent';

  const variants: Record<NonNullable<TactileButtonProps['variant']>, string> = {
    primary:
      'bg-[#FFD60A] hover:bg-[#FFE45C] dark:bg-[#FFD60A] dark:hover:bg-[#FFE45C] text-[#1C1C1E] shadow-[0_6px_18px_-6px_rgba(224,168,0,0.55)]',
    secondary:
      'bg-black/[0.06] hover:bg-black/[0.1] dark:bg-white/[0.1] dark:hover:bg-white/[0.16] text-[#1C1C1E] dark:text-[#F5F5F7]',
    ghost:
      'bg-transparent hover:bg-black/[0.05] dark:hover:bg-white/[0.08] text-[#FFD60A] dark:text-[#FFD60A]',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`${base} ${variants[variant]} ${className}`}
      {...props}
    >
      {loading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
          <span>{loadingLabel ?? children}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}
