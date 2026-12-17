import { describe, it, expect } from 'vitest';
import { maskToken, maskRawLink, sanitizeLogPayload } from '@/lib/sanitize';

describe('Secret sanitization utilities', () => {
  it('masks long tokens and short tokens safely', () => {
    expect(maskToken('short')).toBe('••••');
    expect(maskToken('eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9')).toBe(
      'eyJhbG••••pXVCJ9'
    );
  });

  it('masks query strings and long paths in rawLink', () => {
    const masked = maskRawLink(
      'https://alightcreative.com/auth/callback/longpath?oobCode=secret123'
    );
    expect(masked).toContain('https://alightcreative.com');
    expect(masked).not.toContain('secret123');
    expect(masked).toContain('?[redacted]');
  });

  it('recursively redacts sensitive keys in log payloads', () => {
    const sanitized = sanitizeLogPayload({
      email: 'user@example.com',
      idToken: 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9',
      rawLink: 'https://alightcreative.com/auth/verify?code=xyz',
      nested: {
        apiKey: 'alight_live_secret_123456',
        status: 'ok',
      },
    });

    expect(sanitized.email).toBe('user@example.com');
    expect(sanitized.idToken).toBe('eyJhbG••••pXVCJ9');
    expect(String(sanitized.rawLink)).not.toContain('xyz');
    expect((sanitized.nested as Record<string, unknown>).apiKey).toBe(
      'alight••••123456'
    );
    expect((sanitized.nested as Record<string, unknown>).status).toBe('ok');
  });
});
