import { z } from 'zod';

export const sendMagicLinkSchema = z.object({
  email: z.string().trim().toLowerCase().email('Masukkan alamat email yang valid.'),
});

const ACCEPTED_LINK_HOSTS = ['alight-creative.firebaseapp.com', 'alightcreative.com'];

/**
 * Unwraps a Firebase email-action wrapper into the inner alightcreative.com
 * auth link. Handles single and double URL-encoding of the `link`/`continueUrl`
 * params. Returns the input unchanged when it is already an alight link.
 */
export function normalizeMagicLink(raw: string): string {
  let current = raw.trim().replace(/^["'<]+|["'>]+$/g, '');
  for (let depth = 0; depth < 3; depth += 1) {
    let parsed: URL;
    try {
      parsed = new URL(current);
    } catch {
      return current;
    }
    const host = parsed.hostname.toLowerCase();
    if (host === 'alightcreative.com' && parsed.pathname.startsWith('/auth')) {
      return `https://alightcreative.com${parsed.pathname}${parsed.search}`;
    }
    if (!ACCEPTED_LINK_HOSTS.includes(host)) {
      return current;
    }
    const inner =
      parsed.searchParams.get('link') ??
      parsed.searchParams.get('continueUrl') ??
      '';
    const decoded = inner
      ? decodeURIComponent(decodeURIComponent(inner)) === inner
        ? inner
        : decodeURIComponent(inner)
      : '';
    if (!decoded) return current;
    current = decoded.trim();
  }
  return current;
}

export const verifyAccountSchema = z.object({
  email: z.string().trim().toLowerCase().email('Masukkan alamat email yang valid.'),
  rawLink: z
    .string()
    .trim()
    .url('Masukkan URL callback yang valid.')
    .refine((val) => {
      try {
        const host = new URL(val).hostname.toLowerCase();
        return (
          ACCEPTED_LINK_HOSTS.includes(host) &&
          (host !== 'alightcreative.com' || new URL(val).pathname.startsWith('/auth'))
        );
      } catch {
        return false;
      }
    }, 'Link harus berupa auth Alight Motion atau magic link Firebase.'),
});

export const applyPremiumSchema = z.object({
  email: z.string().trim().toLowerCase().email('Masukkan alamat email yang valid.'),
  idToken: z.string().trim().min(10, 'idToken minimal 10 karakter.'),
});

export type SendMagicLinkInput = z.infer<typeof sendMagicLinkSchema>;
export type VerifyAccountInput = z.infer<typeof verifyAccountSchema>;
export type ApplyPremiumInput = z.infer<typeof applyPremiumSchema>;
