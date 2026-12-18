'use client';

import { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Edit3,
  KeyRound,
  Mail,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { applyPremiumSchema } from '@/lib/schemas';
import { extractActivationInfo, extractIdTokenProfile, formatExpiry } from '@/lib/activation-info';
import { TactileButton } from '@/components/ui/TactileButton';
import { TokenPreview } from '@/components/ui/TokenPreview';
import { SuccessBurst } from '@/components/ui/SuccessBurst';

interface StepApplyPremiumProps {
  email: string;
  idToken: string;
  isLoading: boolean;
  isComplete: boolean;
  completionPayload: Record<string, unknown> | null;
  completedAt: string | null;
  onEmailChange: (email: string) => void;
  onIdTokenChange: (idToken: string) => void;
  onBack: () => void;
  onReset: () => void;
  onSubmit: (validInput: { email: string; idToken: string }) => Promise<void>;
}

export function StepApplyPremium({
  email,
  idToken,
  isLoading,
  isComplete,
  completionPayload,
  completedAt,
  onEmailChange,
  onIdTokenChange,
  onBack,
  onReset,
  onSubmit,
}: StepApplyPremiumProps) {
  const [manualEdit, setManualEdit] = useState(!idToken);
  const [touched, setTouched] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; idToken?: string }>({});

  function validateFields(nextEmail: string, nextToken: string) {
    const res = applyPremiumSchema.safeParse({
      email: nextEmail,
      idToken: nextToken,
    });
    if (res.success) return {};
    const nextErrors: { email?: string; idToken?: string } = {};
    for (const issue of res.error.issues) {
      if (issue.path[0] === 'email' && !nextErrors.email) {
        nextErrors.email = issue.message;
      }
      if (issue.path[0] === 'idToken' && !nextErrors.idToken) {
        nextErrors.idToken = issue.message;
      }
    }
    return nextErrors;
  }

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    const parsed = applyPremiumSchema.safeParse({ email, idToken });
    if (!parsed.success) {
      setErrors(validateFields(email, idToken));
      return;
    }
    setErrors({});
    await onSubmit(parsed.data);
  }

  if (isComplete) {
    const info = {
      ...extractIdTokenProfile(idToken),
      ...extractActivationInfo(completionPayload),
    };
    const expiry = formatExpiry(info.expiryDate);
    const initials = (info.displayName || info.email || email || '?').slice(0, 1).toUpperCase();
    return (
      <div className="space-y-5">
        <SuccessBurst />
        <div className="flex items-start gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#34C759]/15 dark:bg-[#30D158]/20 text-[#34C759] dark:text-[#30D158]">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h2 className="type-step text-[#1C1C1E] dark:text-[#F5F5F7]">
              Premium Aktif
            </h2>
            <p className="mt-1 text-[0.9375rem] text-[#3f3400] dark:text-[#98989D]">
              Akun kamu berhasil diaktifkan 1 tahun Alight Motion Premium.
            </p>
          </div>
        </div>

        <div className="solid-input space-y-3 rounded-2xl p-4">
          <div className="flex items-center gap-3">
            {info.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={info.photoUrl}
                alt={info.displayName || email}
                className="h-12 w-12 rounded-full border border-white/15 object-cover"
              />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FFD60A]/20 text-[1.125rem] font-bold text-[#FFD60A]">
                {initials}
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate text-[0.9375rem] font-semibold text-[#1C1C1E] dark:text-[#F5F5F7]">
                {info.displayName || email}
              </p>
              <p className="truncate text-[0.8125rem] text-[#6E6E73] dark:text-[#98989D]">
                {info.email || email}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 text-[0.8125rem] border-t border-black/[0.06] dark:border-white/[0.1] pt-2.5">
            <span className="text-[#6E6E73] dark:text-[#98989D]">Paket</span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#FFD60A] dark:text-[#FFD60A]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {info.plan || 'Alight Motion Premium'}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 text-[0.8125rem]">
            <span className="text-[#6E6E73] dark:text-[#98989D]">Berlaku sampai</span>
            <span className="font-semibold text-[#1C1C1E] dark:text-[#F5F5F7]">
              {expiry || '12 bulan dari aktivasi'}
            </span>
          </div>
          {completedAt && (
            <div className="flex items-center justify-between gap-2 text-[0.8125rem]">
              <span className="text-[#6E6E73] dark:text-[#98989D]">Diaktifkan</span>
              <span className="type-mono text-[#1C1C1E] dark:text-[#F5F5F7]">
                {new Date(completedAt).toLocaleTimeString()}
              </span>
            </div>
          )}
        </div>

        <div className="flex justify-end pt-1">
          <TactileButton type="button" onClick={onReset} className="w-full sm:w-auto">
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Aktifkan Akun Lain</span>
          </TactileButton>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleFormSubmit} noValidate className="space-y-5">
      <div>
        <h2 className="type-step text-[#1C1C1E] dark:text-[#F5F5F7]">
          Langkah 3 — Terapkan Premium
        </h2>
        <p className="mt-1 text-[0.9375rem] text-[#6E6E73] dark:text-[#98989D]">
          Konfirmasi kredensial terverifikasi kamu untuk mengaktifkan Alight Motion Premium 1 tahun.
        </p>
      </div>

      <div className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="step3-email"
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
              id="step3-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                onEmailChange(e.target.value);
                if (touched || errors.email) {
                  setErrors(validateFields(e.target.value, idToken));
                }
              }}
              aria-invalid={Boolean(errors.email)}
              className={`solid-input w-full rounded-full pl-10 pr-4 py-2.5 text-[0.9375rem] ${
                errors.email ? '!border-[#FF3B30] dark:!border-[#FF453A]' : ''
              }`}
            />
          </div>
          {errors.email && (
            <p className="text-[0.8125rem] font-medium text-[#FF3B30] dark:text-[#FF453A]">
              {errors.email}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="step3-id-token"
              className="type-caption text-[#1C1C1E] dark:text-[#F5F5F7]"
            >
              Identity Token
            </label>
          </div>

          {!manualEdit && idToken ? (
            <TokenPreview token={idToken} />
          ) : (
            <div className="relative">
              <KeyRound
                className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#6E6E73] dark:text-[#98989D]"
                aria-hidden="true"
              />
              <input
                id="step3-id-token"
                type="text"
                placeholder="Tempel idToken yang sudah terverifikasi..."
                value={idToken}
                onChange={(e) => {
                  onIdTokenChange(e.target.value);
                  if (touched || errors.idToken) {
                    setErrors(validateFields(email, e.target.value));
                  }
                }}
                aria-invalid={Boolean(errors.idToken)}
                className={`solid-input type-mono w-full rounded-2xl pl-10 pr-4 py-2.5 placeholder:font-sans placeholder:text-[#6E6E73]/65 dark:placeholder:text-[#98989D]/60 ${
                  errors.idToken ? '!border-[#FF3B30] dark:!border-[#FF453A]' : ''
                }`}
              />
            </div>
          )}

          {errors.idToken && (
            <p className="text-[0.8125rem] font-medium text-[#FF3B30] dark:text-[#FF453A]">
              {errors.idToken}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5 pt-1">
        <TactileButton
          type="button"
          variant="secondary"
          onClick={onBack}
          disabled={isLoading}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back</span>
        </TactileButton>

        <TactileButton
          type="submit"
          loading={isLoading}
          loadingLabel="Menerapkan Premium..."
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>Terapkan Premium</span>
        </TactileButton>
      </div>
    </form>
  );
}
