'use client';

import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { SPRING_DEFAULT, stepVariants } from '@/lib/motion-presets';
import { sanitizeLogPayload } from '@/lib/sanitize';
import { FloatingHeader } from '@/components/layout/FloatingHeader';
import { GlassCard } from '@/components/ui/GlassCard';
import { StatusBanner } from '@/components/ui/StatusBanner';
import { StepMagicLink } from '@/components/activation/StepMagicLink';
import { StepVerifyAccount } from '@/components/activation/StepVerifyAccount';
import { StepApplyPremium } from '@/components/activation/StepApplyPremium';
import { InspectorSheet } from '@/components/activation/InspectorSheet';
import type {
  ActivationState,
  ActivityLogEntry,
  AlightEndpoint,
  ApiProxyResponse,
  WizardStep,
} from '@/types/activation';

const INITIAL_STATE: ActivationState = {
  currentStep: 1,
  direction: 1,
  email: '',
  rawLink: '',
  idToken: '',
  stepStatuses: {
    1: 'idle',
    2: 'idle',
    3: 'idle',
  },
  feedback: null,
  logs: [],
};

function createLogId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `log_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function ActivationWizard() {
  const [state, setState] = useState<ActivationState>(INITIAL_STATE);
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [completionPayload, setCompletionPayload] = useState<Record<string, unknown> | null>(null);
  const [verifyPayload, setVerifyPayload] = useState<Record<string, unknown> | null>(null);
  const [completedAt, setCompletedAt] = useState<string | null>(null);

  // 30-second client-side cooldown timer for 429 rate limits
  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = setInterval(() => {
      setCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldownSeconds]);

  // Keyboard shortcuts: Esc closes Inspector, Cmd/Ctrl+I toggles Inspector
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && isInspectorOpen) {
        setIsInspectorOpen(false);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'i') {
        e.preventDefault();
        setIsInspectorOpen((prev) => !prev);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isInspectorOpen]);

  const goToStep = useCallback((targetStep: WizardStep) => {
    setState((prev) => {
      // Blokir lompat maju: step N hanya bisa dibuka jika step N-1 sudah sukses
      const firstIncomplete = ([1, 2, 3] as WizardStep[]).find(
        (s) => prev.stepStatuses[s] !== 'success'
      );
      if (targetStep > prev.currentStep && firstIncomplete && targetStep > firstIncomplete) {
        return prev;
      }
      if (prev.currentStep === targetStep) return prev;
      return {
        ...prev,
        direction: targetStep > prev.currentStep ? 1 : -1,
        currentStep: targetStep,
      };
    });
  }, []);

  async function callBffEndpoint(
    endpoint: AlightEndpoint,
    payload: Record<string, unknown>
  ): Promise<ApiProxyResponse> {
    const startedAt = performance.now();
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      let json: ApiProxyResponse;
      try {
        json = (await response.json()) as ApiProxyResponse;
      } catch {
        json = {
          ok: false,
          status: response.status,
          message: `Respons tak terduga dari server (HTTP ${response.status}).`,
          durationMs: Math.round(performance.now() - startedAt),
        };
      }

      const logEntry: ActivityLogEntry = {
        id: createLogId(),
        timestamp: new Date().toISOString(),
        endpoint,
        status: json.status ?? response.status,
        ok: Boolean(json.ok),
        durationMs: json.durationMs ?? Math.round(performance.now() - startedAt),
        requestPreview: sanitizeLogPayload(payload),
        responsePreview: sanitizeLogPayload({
          ok: json.ok,
          status: json.status,
          message: json.message,
          ...(json.idToken ? { idToken: json.idToken } : {}),
          ...(json.data ? { data: json.data } : {}),
        }),
      };

      setState((prev) => ({
        ...prev,
        logs: [logEntry, ...prev.logs],
      }));

      return json;
    } catch {
      const durationMs = Math.round(performance.now() - startedAt);
      const fallback: ApiProxyResponse = {
        ok: false,
        status: 0,
        message: 'Kesalahan jaringan saat menghubungi proxy BFF. Periksa koneksi kamu.',
        durationMs,
      };
      const logEntry: ActivityLogEntry = {
        id: createLogId(),
        timestamp: new Date().toISOString(),
        endpoint,
        status: 0,
        ok: false,
        durationMs,
        requestPreview: sanitizeLogPayload(payload),
        responsePreview: { ok: false, message: fallback.message },
      };
      setState((prev) => ({
        ...prev,
        logs: [logEntry, ...prev.logs],
      }));
      return fallback;
    }
  }

  async function handleSendMagicLink(validEmail: string) {
    setState((prev) => ({
      ...prev,
      email: validEmail,
      stepStatuses: { ...prev.stepStatuses, 1: 'loading' },
      feedback: {
        type: 'status',
        title: 'Mengirim Magic Link',
        message: `Meminta tautan masuk sekali pakai untuk ${validEmail}...`,
      },
    }));

    const res = await callBffEndpoint('/api/alight/send-magiclink', {
      email: validEmail,
    });

    if (res.ok) {
      setState((prev) => ({
        ...prev,
        currentStep: 2,
        direction: 1,
        email: validEmail,
        stepStatuses: { ...prev.stepStatuses, 1: 'success' },
        feedback: {
          type: 'completion',
          title: 'Magic Link Terkirim',
          message: `Magic link dikirim ke ${validEmail}. Cek kotak masuk dan salin tautan autentikasinya.`,
        },
      }));
      return;
    }

    if (res.status === 429) {
      setCooldownSeconds(30);
      setState((prev) => ({
        ...prev,
        stepStatuses: { ...prev.stepStatuses, 1: 'warning' },
        feedback: {
          type: 'warning',
          title: 'Dibatasi',
          message: res.message || 'Terlalu banyak permintaan. Tunggu 30 detik sebelum mencoba lagi.',
        },
      }));
      return;
    }

    setState((prev) => ({
      ...prev,
      stepStatuses: { ...prev.stepStatuses, 1: 'error' },
      feedback: {
        type: 'error',
        title: 'Failed to Send Magic Link',
        message: res.message || 'Gagal mengirim magic link. Coba lagi.',
      },
    }));
  }

  async function handleVerifyAccount(validInput: {
    email: string;
    rawLink: string;
  }) {
    setState((prev) => ({
      ...prev,
      email: validInput.email,
      rawLink: validInput.rawLink,
      stepStatuses: { ...prev.stepStatuses, 2: 'loading' },
      feedback: {
        type: 'status',
        title: 'Memverifikasi Akun',
        message: 'Memvalidasi tautan autentikasi dan mengambil idToken...',
      },
    }));

    const res = await callBffEndpoint('/api/alight/verify-account', validInput);

    if (res.ok) {
      setVerifyPayload(
        sanitizeLogPayload(
          res.data && typeof res.data === 'object'
            ? (res.data as Record<string, unknown>)
            : {}
        )
      );
      if (res.idToken) {
        setState((prev) => ({
          ...prev,
          idToken: res.idToken!,
          stepStatuses: { ...prev.stepStatuses, 2: 'success' },
          feedback: {
            type: 'status',
            title: 'Akun Terverifikasi',
            message: 'idToken berhasil diambil. Menerapkan Premium otomatis...',
          },
        }));
        // Apply premium otomatis tanpa tombol
        await handleApplyPremium({
          email: validInput.email,
          idToken: res.idToken!,
        });
      } else {
        setState((prev) => ({
          ...prev,
          stepStatuses: { ...prev.stepStatuses, 2: 'warning' },
          feedback: {
            type: 'warning',
            title: 'Terverifikasi Tanpa idToken',
            message:
              'Server berhasil tanpa field idToken. Minta magic link baru lalu verifikasi lagi.',
            action: {
              label: 'Kembali ke Langkah 1 (Kirim Ulang Link)',
              targetStep: 1,
            },
          },
        }));
      }
      return;
    }

    const msgLower = (res.message || '').toLowerCase();
    const isExpiredOrUsed =
      msgLower.includes('expired') ||
      msgLower.includes('used') ||
      msgLower.includes('invalid link');

    setState((prev) => ({
      ...prev,
      stepStatuses: {
        ...prev.stepStatuses,
        2: isExpiredOrUsed ? 'warning' : 'error',
      },
      feedback: {
        type: isExpiredOrUsed ? 'warning' : 'error',
        title: isExpiredOrUsed ? 'Magic Link Kedaluwarsa atau Sudah Dipakai' : 'Verifikasi Gagal',
        message:
          res.message || 'Tidak dapat memverifikasi magic link ini. Minta link baru.',
        ...(isExpiredOrUsed
          ? {
              action: {
                label: 'Kembali ke Langkah 1 (Kirim Ulang Link)',
                targetStep: 1,
              },
            }
          : {}),
      },
    }));
  }

  async function handleApplyPremium(validInput: {
    email: string;
    idToken: string;
  }) {
    setState((prev) => ({
      ...prev,
      email: validInput.email,
      idToken: validInput.idToken,
      stepStatuses: { ...prev.stepStatuses, 3: 'loading' },
      feedback: {
        type: 'status',
        title: 'Menerapkan Premium',
        message: `Mengaktifkan Alight Motion Premium 1 tahun untuk ${validInput.email}...`,
      },
    }));

    const res = await callBffEndpoint('/api/alight/apply-premium', validInput);

    if (res.ok) {
      setCompletionPayload(
        sanitizeLogPayload({
          status: res.status,
          message: res.message,
          ...(res.data && typeof res.data === 'object'
            ? (res.data as Record<string, unknown>)
            : {}),
        })
      );
      setCompletedAt(new Date().toISOString());
      setState((prev) => ({
        ...prev,
        currentStep: 2,
        stepStatuses: { ...prev.stepStatuses, 3: 'success' },
        feedback: null,
      }));
      return;
    }

    setState((prev) => ({
      ...prev,
      stepStatuses: { ...prev.stepStatuses, 3: 'error' },
      feedback: {
        type: 'error',
        title: 'Aktivasi Gagal',
        message: res.message || 'Gagal menerapkan Premium dengan token tersebut.',
      },
    }));
  }

  function handleReset() {
    setCompletionPayload(null);
    setVerifyPayload(null);
    setCompletedAt(null);
    setCooldownSeconds(0);
    setState((prev) => ({
      ...prev,
      currentStep: 1,
      direction: -1,
      rawLink: '',
      idToken: '',
      stepStatuses: { 1: 'idle', 2: 'idle', 3: 'idle' },
      feedback: null,
    }));
  }

  return (
    <div className="relative flex min-h-dvh flex-col">
      <FloatingHeader
        logCount={state.logs.length}
        isInspectorOpen={isInspectorOpen}
        onToggleInspector={() => setIsInspectorOpen((prev) => !prev)}
      />

      <main className="mx-auto mt-8 w-full max-w-3xl flex-1 px-4 space-y-8 sm:px-6">
        <div className="space-y-2 px-1">
          <h1 className="type-hero text-[clamp(2rem,6vw,3.5rem)] text-[#1C1C1E]">
            Alight Motion Premium
          </h1>
          <p className="type-body text-[#3f3400]">
            Aktifkan keanggotaan Alight Motion Premium 1 tahun dalam dua langkah terpandu.
          </p>
        </div>

        <GlassCard className="space-y-6">
          <StatusBanner
            feedback={state.feedback}
            onDismiss={() => setState((prev) => ({ ...prev, feedback: null }))}
            onAction={goToStep}
          />

          <div className="overflow-hidden">
            <AnimatePresence mode="wait" initial={false} custom={state.direction}>
              <motion.div
                key={state.currentStep}
                custom={state.direction}
                variants={stepVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={SPRING_DEFAULT}
              >
                {state.currentStep === 1 && (
                  <StepMagicLink
                    email={state.email}
                    isLoading={state.stepStatuses[1] === 'loading'}
                    cooldownSeconds={cooldownSeconds}
                    onEmailChange={(email) =>
                      setState((prev) => ({ ...prev, email }))
                    }
                    onSubmit={handleSendMagicLink}
                  />
                )}

                {state.currentStep === 2 &&
                  (state.stepStatuses[3] === 'success' ? (
                    <StepApplyPremium
                      email={state.email}
                      idToken={state.idToken}
                      isLoading={false}
                      isComplete
                      completionPayload={
                        verifyPayload || completionPayload
                          ? { ...(verifyPayload ?? {}), ...(completionPayload ?? {}) }
                          : null
                      }
                      completedAt={completedAt}
                      onEmailChange={(email) =>
                        setState((prev) => ({ ...prev, email }))
                      }
                      onIdTokenChange={(idToken) =>
                        setState((prev) => ({ ...prev, idToken }))
                      }
                      onBack={() => goToStep(1)}
                      onReset={handleReset}
                      onSubmit={handleApplyPremium}
                    />
                  ) : (
                    <StepVerifyAccount
                      email={state.email}
                      rawLink={state.rawLink}
                      isLoading={
                        state.stepStatuses[2] === 'loading' ||
                        state.stepStatuses[3] === 'loading'
                      }
                      onEmailChange={(email) =>
                        setState((prev) => ({ ...prev, email }))
                      }
                      onRawLinkChange={(rawLink) =>
                        setState((prev) => ({ ...prev, rawLink }))
                      }
                      onBack={() => goToStep(1)}
                      onSubmit={handleVerifyAccount}
                    />
                  ))}
              </motion.div>
            </AnimatePresence>
          </div>
        </GlassCard>
      </main>

      <div aria-hidden="true" className="pointer-events-none mt-auto">
        <img
          src="/footer-wave3.png"
          alt=""
          className="block w-full select-none"
          loading="lazy"
        />
      </div>

      <footer className="px-4 pb-8 pt-2 sm:px-6">
        <div className="mx-auto w-full max-w-3xl space-y-5">
          <div>
            <p className="mt-2 max-w-md text-left text-[0.8125rem] leading-relaxed text-white/45">
              Alight Motion Premium Free - 1 year..!! Aktivasi akun Alight Motion
              Premium 1 tahun dengan alur terpandu — cepat, aman, dan mudah.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="https://instagram.com/zamm_soft_spoken"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06] text-white/60 transition-colors hover:bg-[#E1306C]/20 hover:text-[#E1306C]"
            >
              <img src="/icon-instagram.png" alt="" className="h-5 w-5" aria-hidden="true" />
            </a>
            <a
              href="https://t.me/zamm_soft_spoken"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Telegram"
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06] transition-colors hover:bg-[#229ED9]/20"
            >
              <img src="/icon-telegram.png" alt="" className="h-5 w-5" aria-hidden="true" />
            </a>
            <a
              href="https://tiktok.com/@zamm_soft_spoken"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok"
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06] text-white/60 transition-colors hover:bg-white/15 hover:text-white"
            >
              <img src="/icon-tiktok.png" alt="" className="h-5 w-5" aria-hidden="true" />
            </a>
            <a
              href="mailto:ask@zymzz.my.id"
              aria-label="Email Support"
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06] text-white/60 transition-colors hover:bg-[#FFD60A]/20 hover:text-[#FFD60A]"
            >
              <img src="/icon-mail.png" alt="" className="h-5 w-5" aria-hidden="true" />
            </a>
          </div>

          <p className="border-t border-black/10 pt-4 text-center text-[0.75rem] text-black/50 dark:border-white/10 dark:text-white/40">
            © 2026 ZYMZZPEDIA — © Alight Motion. All rights reserved.
          </p>
        </div>
      </footer>

      <InspectorSheet
        isOpen={isInspectorOpen}
        logs={state.logs}
        onClose={() => setIsInspectorOpen(false)}
        onClearLogs={() => setState((prev) => ({ ...prev, logs: [] }))}
      />
    </div>
  );
}
