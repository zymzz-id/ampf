'use client';

import { useState } from 'react';
import { Mail, ArrowRight } from 'lucide-react';
import { sendMagicLinkSchema } from '@/lib/schemas';
import { TactileButton } from '@/components/ui/TactileButton';

interface StepMagicLinkProps {
  email: string;
  isLoading: boolean;
  cooldownSeconds: number;
  onEmailChange: (email: string) => void;
  onSubmit: (validEmail: string) => Promise<void>;
}

export function StepMagicLink({
  email,
  isLoading,
  cooldownSeconds,
  onEmailChange,
  onSubmit,
}: StepMagicLinkProps) {
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function validate(value: string): string | null {
    const res = sendMagicLinkSchema.safeParse({ email: value });
    if (res.success) return null;
    return res.error.issues[0]?.message ?? 'Please enter a valid email address.';
  }

  function handleChange(nextValue: string) {
    onEmailChange(nextValue);
    if (touched || error) {
      setError(validate(nextValue));
    }
  }

  function handleBlur() {
    setTouched(true);
    setError(validate(email));
  }

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    const parsed = sendMagicLinkSchema.safeParse({ email });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Please enter a valid email address.');
      return;
    }
    setError(null);
    await onSubmit(parsed.data.email);
  }

  const isDisabled = isLoading || cooldownSeconds > 0;

  return (
    <form onSubmit={handleFormSubmit} noValidate className="space-y-5">
      <div>
        <h2 className="type-step text-[#1C1C1E] dark:text-[#F5F5F7]">
          Langkah 1 — Kirim Magic Link
        </h2>
        <p className="mt-1 text-[0.9375rem] text-[#6E6E73] dark:text-[#98989D]">
          Masukkan email akun Alight Motion kamu untuk menerima tautan autentikasi sekali pakai.
        </p>
      </div>

      <div className="space-y-2">
        <label
          htmlFor="step1-email"
          className="type-caption block text-[#1C1C1E] dark:text-[#F5F5F7]"
        >
          Email Akun
        </label>
        <div className="relative">
          <Mail
            className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#6E6E73] dark:text-[#98989D]"
            aria-hidden="true"
          />
          <input
            id="step1-email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="kamu@contoh.com"
            value={email}
            onChange={(e) => handleChange(e.target.value)}
            onBlur={handleBlur}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'step1-email-error' : undefined}
            className={`solid-input w-full rounded-full pl-10 pr-4 py-2.5 text-[0.9375rem] placeholder:text-[#6E6E73]/65 dark:placeholder:text-[#98989D]/60 ${
              error ? '!border-[#FF3B30] dark:!border-[#FF453A]' : ''
            }`}
          />
        </div>
        {error && (
          <p
            id="step1-email-error"
            className="text-[0.8125rem] font-medium text-[#FF3B30] dark:text-[#FF453A]"
          >
            {error}
          </p>
        )}
      </div>

      <div className="flex items-center justify-end pt-1">
        <TactileButton
          type="submit"
          loading={isLoading}
          loadingLabel="Mengirim Magic Link..."
          disabled={isDisabled}
          className="w-full sm:w-auto"
        >
          {cooldownSeconds > 0 ? (
            <span>Retry in {cooldownSeconds}s</span>
          ) : (
            <>
              <span>Kirim Magic Link</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </TactileButton>
      </div>
    </form>
  );
}
