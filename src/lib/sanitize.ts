const SENSITIVE_KEY_PATTERN = /token|key|secret|rawlink|password|authorization/i;

export function maskToken(token: string): string {
  const trimmed = token.trim();
  if (trimmed.length < 14) {
    return '••••';
  }
  return `${trimmed.slice(0, 6)}••••${trimmed.slice(-6)}`;
}

export function maskRawLink(rawLink: string): string {
  const trimmed = rawLink.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    const pathPreview =
      parsed.pathname.length > 16
        ? `${parsed.pathname.slice(0, 12)}•••`
        : parsed.pathname;
    const hasQuery = parsed.search.length > 0 ? '?[redacted]' : '';
    return `${parsed.origin}${pathPreview}${hasQuery}`;
  } catch {
    if (trimmed.length <= 20) return '••••';
    return `${trimmed.slice(0, 14)}••••${trimmed.slice(-4)}`;
  }
}

function sanitizeValue(key: string, value: unknown): unknown {
  if (value === null || value === undefined) {
    return value;
  }

  if (typeof value === 'string') {
    if (SENSITIVE_KEY_PATTERN.test(key)) {
      if (key.toLowerCase().includes('link')) {
        return maskRawLink(value);
      }
      return maskToken(value);
    }
    return value;
  }

  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(key, item));
  }

  if (typeof value === 'object') {
    return sanitizeLogPayload(value as Record<string, unknown>);
  }

  return value;
}

export function sanitizeLogPayload(
  obj: Record<string, unknown>
): Record<string, unknown> {
  const sanitized: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    sanitized[key] = sanitizeValue(key, value);
  }
  return sanitized;
}
