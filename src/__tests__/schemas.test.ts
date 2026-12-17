import { describe, it, expect } from 'vitest';
import {
  sendMagicLinkSchema,
  verifyAccountSchema,
  applyPremiumSchema,
  normalizeMagicLink,
} from '@/lib/schemas';

describe('Zod validation schemas', () => {
  it('trims and lowercases valid emails in sendMagicLinkSchema', () => {
    const res = sendMagicLinkSchema.safeParse({ email: '  User@Example.COM  ' });
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.email).toBe('user@example.com');
    }
  });

  it('rejects invalid emails', () => {
    const res = sendMagicLinkSchema.safeParse({ email: 'not-an-email' });
    expect(res.success).toBe(false);
  });

  it('enforces https://alightcreative.com/auth/ prefix in verifyAccountSchema', () => {
    const valid = verifyAccountSchema.safeParse({
      email: 'user@example.com',
      rawLink: 'https://alightcreative.com/auth/login?oobCode=12345',
    });
    expect(valid.success).toBe(true);

    const wrongOrigin = verifyAccountSchema.safeParse({
      email: 'user@example.com',
      rawLink: 'https://evil.example.com/auth/login?oobCode=12345',
    });
    expect(wrongOrigin.success).toBe(false);
  });

  it('enforces minimum idToken length of 10 characters in applyPremiumSchema', () => {
    const shortToken = applyPremiumSchema.safeParse({
      email: 'user@example.com',
      idToken: 'short',
    });
    expect(shortToken.success).toBe(false);

    const validToken = applyPremiumSchema.safeParse({
      email: 'user@example.com',
      idToken: 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9',
    });
    expect(validToken.success).toBe(true);
  });
});

describe('normalizeMagicLink', () => {
  it('unwraps the Firebase email-action wrapper to the inner auth link', () => {
    const firebaseLink =
      'https://alight-creative.firebaseapp.com/__/auth/links?link=https%3A%2F%2Falightcreative.com%2Fauth_action%2F%3FapiKey%3DAIzaSyX%26mode%3DsignIn%26oobCode%3Dabc123';
    expect(normalizeMagicLink(firebaseLink)).toBe(
      'https://alightcreative.com/auth_action/?apiKey=AIzaSyX&mode=signIn&oobCode=abc123'
    );
  });

  it('handles double-encoded continueUrl parameters', () => {
    const link =
      'https://alight-creative.firebaseapp.com/__/auth/links?link=https%3A%2F%2Falightcreative.com%2Fauth_action%2F%3FcontinueUrl%253Dhttps%253A%2F%2Falightcreative.com%253Fui_sid%25253D1';
    const out = normalizeMagicLink(link);
    expect(out.startsWith('https://alightcreative.com/auth_action/')).toBe(true);
  });

  it('passes through plain alightcreative auth links', () => {
    const link = 'https://alightcreative.com/auth/login?oobCode=1';
    expect(normalizeMagicLink(link)).toBe(link);
  });
});
