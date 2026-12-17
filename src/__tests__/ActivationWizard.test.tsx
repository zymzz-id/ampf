import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ActivationWizard } from '@/components/activation/ActivationWizard';

describe('ActivationWizard 3-step flow', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('completes Step 1 -> Step 2 (verify auto-applies) and resets cleanly', async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      // Step 1: send-magiclink
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          ok: true,
          status: 200,
          message: 'Magic link dispatched.',
          durationMs: 120,
        }),
      })
      // Step 2: verify-account
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          ok: true,
          status: 200,
          message: 'Verified.',
          idToken: 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9_valid_token',
          durationMs: 145,
        }),
      })
      // Step 3: apply-premium
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          ok: true,
          status: 200,
          message: 'Premium applied for 1 year.',
          data: { plan: '1-year-premium' },
          durationMs: 210,
        }),
      });

    vi.stubGlobal('fetch', fetchMock);

    render(<ActivationWizard />);

    // Step 1
    const emailInput = screen.getByLabelText(/account email/i);
    await user.type(emailInput, 'creator@example.com');
    await user.click(screen.getByRole('button', { name: /send magic link/i }));

    await waitFor(() => {
      expect(screen.getByText(/step 2 — verify magic link/i)).toBeInTheDocument();
    });

    // Step 2: email should be pre-filled
    const step2Email = screen.getByLabelText(/account email/i) as HTMLInputElement;
    expect(step2Email.value).toBe('creator@example.com');

    const rawLinkInput = screen.getByLabelText(/magic link url/i);
    await user.type(
      rawLinkInput,
      'https://alightcreative.com/auth/verify?oobCode=abc12345'
    );
    await user.click(screen.getByRole('button', { name: /verify account/i }));

    // Verify sukses → apply-premium otomatis → kartu sukses langsung tampil
    await waitFor(() => {
      expect(screen.getByText(/premium aktif/i)).toBeInTheDocument();
    });

    expect(screen.getAllByText(/creator@example.com/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/1-year-premium/i)).toBeInTheDocument();

    expect(fetchMock).toHaveBeenCalledTimes(3);

    // Reset back to Step 1
    await user.click(screen.getByRole('button', { name: /activate another account/i }));
    await waitFor(() => {
      expect(screen.getByText(/step 1 — send magic link/i)).toBeInTheDocument();
    });
  });

  it('shows recovery action when Step 2 link is expired', async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          ok: true,
          status: 200,
          message: 'Sent.',
          durationMs: 90,
        }),
      })
      .mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: async () => ({
          ok: false,
          status: 400,
          message: 'Magic link has expired or was already used.',
          durationMs: 110,
        }),
      });

    vi.stubGlobal('fetch', fetchMock);

    render(<ActivationWizard />);

    await user.type(screen.getByLabelText(/account email/i), 'creator@example.com');
    await user.click(screen.getByRole('button', { name: /send magic link/i }));

    await waitFor(() => {
      expect(screen.getByLabelText(/magic link url/i)).toBeInTheDocument();
    });

    await user.type(
      screen.getByLabelText(/magic link url/i),
      'https://alightcreative.com/auth/verify?oobCode=expired'
    );
    await user.click(screen.getByRole('button', { name: /verify account/i }));

    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: /back to step 1 \(resend link\)/i })
      ).toBeInTheDocument();
    });
  });
});
