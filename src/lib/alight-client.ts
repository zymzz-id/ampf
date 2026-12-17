import 'server-only';
import type { ApiProxyResponse } from '@/types/activation';

const UPSTREAM_TIMEOUT_MS = 15_000;

function getUpstreamConfig(): { baseUrl: string; apiKey: string } {
  const baseUrl = process.env.ALIGHT_API_BASE_URL?.trim();
  const apiKey = process.env.ALIGHT_API_KEY?.trim();

  if (!baseUrl || !apiKey) {
    throw new Error(
      'Server configuration error: ALIGHT_API_BASE_URL or ALIGHT_API_KEY is missing.'
    );
  }

  return {
    baseUrl: baseUrl.replace(/\/+$/, ''),
    apiKey,
  };
}

function extractIdToken(payload: unknown): string | undefined {
  if (!payload || typeof payload !== 'object') return undefined;
  const record = payload as Record<string, unknown>;

  if (typeof record.idToken === 'string' && record.idToken.trim()) {
    return record.idToken.trim();
  }
  if (typeof record.token === 'string' && record.token.trim()) {
    return record.token.trim();
  }

  if (record.data && typeof record.data === 'object') {
    const nested = record.data as Record<string, unknown>;
    if (typeof nested.idToken === 'string' && nested.idToken.trim()) {
      return nested.idToken.trim();
    }
    if (typeof nested.token === 'string' && nested.token.trim()) {
      return nested.token.trim();
    }
  }

  return undefined;
}

function extractMessage(payload: unknown, fallback: string): string {
  if (!payload || typeof payload !== 'object') return fallback;
  const record = payload as Record<string, unknown>;

  if (typeof record.message === 'string' && record.message.trim()) {
    return record.message.trim();
  }
  if (typeof record.error === 'string' && record.error.trim()) {
    return record.error.trim();
  }
  if (record.data && typeof record.data === 'object') {
    const nested = record.data as Record<string, unknown>;
    if (typeof nested.message === 'string' && nested.message.trim()) {
      return nested.message.trim();
    }
  }

  return fallback;
}

export async function forwardAlightRequest<T = unknown>(
  endpointPath: 'send-magiclink' | 'verify-account' | 'apply-premium',
  body: Record<string, unknown>
): Promise<ApiProxyResponse<T>> {
  const startedAt = Date.now();

  let config: { baseUrl: string; apiKey: string };
  try {
    config = getUpstreamConfig();
  } catch (err) {
    return {
      ok: false,
      status: 500,
      message: err instanceof Error ? err.message : 'Missing server configuration.',
      durationMs: Date.now() - startedAt,
    };
  }

  const targetUrl = `${config.baseUrl}/${endpointPath}`;

  try {
    const response = await fetch(targetUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': config.apiKey,
      },
      body: JSON.stringify(body),
      cache: 'no-store',
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });

    const rawText = await response.text();
    let parsed: unknown = null;

    if (rawText) {
      try {
        parsed = JSON.parse(rawText) as unknown;
      } catch {
        parsed = { rawText: rawText.slice(0, 300) };
      }
    }

    const durationMs = Date.now() - startedAt;
    const idToken = extractIdToken(parsed);
    const defaultMessage = response.ok
      ? 'Request completed successfully.'
      : `Upstream service returned HTTP ${response.status}.`;
    const message = extractMessage(parsed, defaultMessage);

    return {
      ok: response.ok,
      status: response.status,
      message,
      ...(idToken ? { idToken } : {}),
      ...(parsed !== null ? { data: parsed as T } : {}),
      durationMs,
    };
  } catch (err) {
    const durationMs = Date.now() - startedAt;
    const isTimeout =
      err instanceof Error &&
      (err.name === 'TimeoutError' || err.name === 'AbortError');

    return {
      ok: false,
      status: isTimeout ? 504 : 502,
      message: isTimeout
        ? 'Upstream request timed out after 15 seconds. Please try again.'
        : 'Unable to reach upstream activation service. Please try again.',
      durationMs,
    };
  }
}
