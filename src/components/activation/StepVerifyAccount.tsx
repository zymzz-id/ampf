'use client';

import { useState } from 'react';
import { ArrowLeft, ArrowRight, CircleHelp, ClipboardPaste, Link2, Mail } from 'lucide-react';
import { verifyAccountSchema } from '@/lib/schemas';
import { TactileButton } from '@/components/ui/TactileButton';

interface StepVerifyAccountProps {
  email: string;
  rawLink: string;
  isLoading: boolean;
  onEmailChange: (email: string) => void;
  onRawLinkChange: (rawLink: string) => void;
  onBack: () => void;
  onSubmit: (validInput: { email: string; rawLink: string }) => Promise<void>;
}

function cleanPastedUrl(value: string): string {
  return value.trim().replace(/^["']+|["']+$/g, '');
}

export function StepVerifyAccount({
  email,
  rawLink,
  isLoading,
  onEmailChange,
  onRawLinkChange,
  onBack,
  onSubmit,
}: StepVerifyAccountProps) {
  const [touched, setTouched] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; rawLink?: string }>({});
  const [pasteHint, setPasteHint] = useState<string | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);

  function validateFields(nextEmail: string, nextLink: string) {
    const res = verifyAccountSchema.safeParse({
      email: nextEmail,
      rawLink: cleanPastedUrl(nextLink),
    });
    if (res.success) return {};
    const nextErrors: { email?: string; rawLink?: string } = {};
    for (const issue of res.error.issues) {
      if (issue.path[0] === 'email' && !nextErrors.email) {
        nextErrors.email = issue.message;
      }
      if (issue.path[0] === 'rawLink' && !nextErrors.rawLink) {
        nextErrors.rawLink = issue.message;
      }
    }
    return nextErrors;
  }

  function handleEmailChange(val: string) {
    onEmailChange(val);
    if (touched || errors.email) {
      setErrors(validateFields(val, rawLink));
    }
  }

  function handleLinkChange(val: string) {
    const cleaned = cleanPastedUrl(val);
    onRawLinkChange(cleaned);
    setPasteHint(null);
    if (touched || errors.rawLink) {
      setErrors(validateFields(email, cleaned));
    }
  }

  async function handlePasteClick() {
    try {
      if (!navigator.clipboard?.readText) {
        setPasteHint('Tekan Ctrl/Cmd+V untuk menempel');
        return;
      }
      const clipText = await navigator.clipboard.readText();
      const cleaned = cleanPastedUrl(clipText);
      if (cleaned) {
        onRawLinkChange(cleaned);
        setPasteHint(null);
        if (touched || errors.rawLink) {
          setErrors(validateFields(email, cleaned));
        }
      } else {
        setPasteHint(null);
      }
    } catch {
      setPasteHint(null);
    }
  }

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    const cleanedLink = cleanPastedUrl(rawLink);
    if (cleanedLink !== rawLink) {
      onRawLinkChange(cleanedLink);
    }

    const parsed = verifyAccountSchema.safeParse({
      email,
      rawLink: cleanedLink,
    });

    if (!parsed.success) {
      setErrors(validateFields(email, cleanedLink));
      return;
    }

    setErrors({});
    await onSubmit(parsed.data);
  }

  return (
    <form onSubmit={handleFormSubmit} noValidate className="space-y-5">
      <div>
        <h2 className="type-step text-[#1C1C1E] dark:text-[#F5F5F7]">
          Langkah 2 — Verifikasi Magic Link
        </h2>
        <p className="mt-1 text-[0.9375rem] text-[#6E6E73] dark:text-[#98989D]">
          Tempel URL autentikasi lengkap dari email kamu untuk mengambil{' '}
          <code className="type-mono rounded bg-black/[0.06] dark:bg-white/[0.1] px-1.5 py-0.5">
            idToken
          </code>
          .
        </p>
      </div>

      <div className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="step2-email"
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
              id="step2-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => handleEmailChange(e.target.value)}
              onBlur={() => {
                setTouched(true);
                setErrors(validateFields(email, rawLink));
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

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="step2-raw-link"
              className="type-caption text-[#1C1C1E] dark:text-[#F5F5F7]"
            >
              URL Magic Link
            </label>
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              className="tactile-press inline-flex items-center gap-1 rounded-lg px-1.5 py-0.5 text-[0.75rem] font-semibold text-[#e0a800] underline-offset-2 hover:underline dark:text-[#FFD60A] cursor-pointer"
            >
              <CircleHelp className="h-3.5 w-3.5" aria-hidden="true" />
              Cara Mendapatkan Link URL
            </button>
          </div>
          <div className="relative flex items-center">
            <Link2
              className="pointer-events-none absolute left-3.5 h-[18px] w-[18px] text-[#6E6E73] dark:text-[#98989D]"
              aria-hidden="true"
            />
            <input
              id="step2-raw-link"
              type="url"
              placeholder="Tempel tautan dari email kamu (Firebase atau alightcreative.com)"
              value={rawLink}
              onChange={(e) => handleLinkChange(e.target.value)}
              onBlur={() => {
                setTouched(true);
                setErrors(validateFields(email, rawLink));
              }}
              aria-invalid={Boolean(errors.rawLink)}
              aria-describedby={errors.rawLink ? 'step2-link-error' : undefined}
              className={`solid-input w-full rounded-full pl-10 pr-28 py-2.5 text-[0.9375rem] placeholder:text-[#6E6E73]/65 dark:placeholder:text-[#98989D]/60 ${
                errors.rawLink ? '!border-[#FF3B30] dark:!border-[#FF453A]' : ''
              }`}
            />
            <button
              type="button"
              onClick={handlePasteClick}
              className="tactile-press absolute right-1.5 inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-black/[0.06] hover:bg-black/[0.1] dark:bg-white/[0.12] dark:hover:bg-white/[0.18] px-2.5 py-1 text-[0.75rem] font-semibold text-[#1C1C1E] dark:text-[#F5F5F7] cursor-pointer"
            >
              <ClipboardPaste className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tempel Link</span>
            </button>
          </div>
          {pasteHint && (
            <p className="text-[0.8125rem] text-[#6E6E73] dark:text-[#98989D]">
              {pasteHint}
            </p>
          )}
          {errors.rawLink && (
            <p
              id="step2-link-error"
              className="text-[0.8125rem] font-medium text-[#FF3B30] dark:text-[#FF453A]"
            >
              {errors.rawLink}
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
          loadingLabel="Memverifikasi Akun..."
        >
          <span>Verifikasi Akun</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </TactileButton>
      </div>

      {helpOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 backdrop-blur-sm sm:items-center"
          onClick={() => setHelpOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Cara Mendapatkan Link URL"
        >
          <div
            className="w-full max-w-md rounded-3xl border border-white/10 bg-[#191C1F]/95 p-5 shadow-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="type-step text-[#F5F5F7]">Cara Mendapatkan Link URL</h3>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                aria-label="Tutup"
                className="tactile-press -mt-1 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/[0.08] text-[#F5F5F7] hover:bg-white/15"
              >
                ✕
              </button>
            </div>
            <ol className="mt-4 list-decimal space-y-3 pl-5 text-[0.875rem] leading-relaxed text-white/70">
              <li>
                Buka email dari <span className="font-semibold text-[#F5F5F7]">noreply@alight-creative.firebaseapp.com</span> berjudul &quot;Sign in to Alight Creative&quot;.
              </li>
              <li>
                Kalau pesannya <span className="font-semibold text-[#FFD60A]">tidak masuk di folder Utama/Inbox</span>, cek di folder <span className="font-semibold text-[#FFD60A]">Spam</span> — sering kali email verifikasi terdeteksi spam.
              </li>
              <li>
                Di dalam email, <span className="font-semibold text-[#FFD60A]">tekan lama</span> teks tautan <span className="font-semibold text-[#F5F5F7]">Sign in to Alight Creative</span> sampai muncul Pop-Up, lalu pilih <span className="font-semibold text-[#F5F5F7]">Salin URL</span> / <span className="font-semibold text-[#F5F5F7]">Copy link address</span>.
              </li>
              <li>
                Kembali ke halaman ini dan tekan tombol <span className="font-semibold text-[#F5F5F7]">Tempel Link</span> — tautan otomatis terisi.
              </li>
            </ol>
            <p className="mt-4 text-[0.8125rem] text-white/45">
              Link hanya berlaku satu kali — jangan buka tautannya di browser, cukup salin URL-nya saja.
            </p>
            <TactileButton
              type="button"
              className="mt-5 w-full"
              onClick={() => setHelpOpen(false)}
            >
              <span>Mengerti</span>
            </TactileButton>
          </div>
        </div>
      )}
    </form>
  );
}
