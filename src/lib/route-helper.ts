import 'server-only';
import { NextRequest, NextResponse } from 'next/server';
import type { ZodSchema } from 'zod';
import { checkRateLimit } from '@/lib/rate-limit';
import { forwardAlightRequest } from '@/lib/alight-client';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, max-age=0',
};

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get('x-real-ip')?.trim();
  return realIp || 'local-client';
}

export async function handleAlightProxy<T extends Record<string, unknown>>(
  req: NextRequest,
  endpointPath: 'send-magiclink' | 'verify-account' | 'apply-premium',
  schema: ZodSchema<T>,
  transform?: (data: T) => T
): Promise<NextResponse> {
  const ip = getClientIp(req);
  const limit = checkRateLimit(`${endpointPath}:${ip}`);

  if (!limit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        status: 429,
        message: `Too many requests. Please wait ${limit.retryAfterSeconds}s before trying again.`,
        durationMs: 0,
      },
      {
        status: 429,
        headers: {
          ...NO_STORE_HEADERS,
          'Retry-After': String(limit.retryAfterSeconds),
        },
      }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json(
      {
        ok: false,
        status: 400,
        message: 'Invalid JSON request body.',
        durationMs: 0,
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const parsed = schema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? 'Invalid request parameters.';
    return NextResponse.json(
      {
        ok: false,
        status: 400,
        message: firstIssue,
        durationMs: 0,
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const result = await forwardAlightRequest(endpointPath, transform ? transform(parsed.data) : parsed.data);
  return NextResponse.json(result, {
    status: result.status,
    headers: NO_STORE_HEADERS,
  });
}
