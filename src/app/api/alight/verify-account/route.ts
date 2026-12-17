import { NextRequest } from 'next/server';
import { verifyAccountSchema, normalizeMagicLink } from '@/lib/schemas';
import { handleAlightProxy } from '@/lib/route-helper';

export async function POST(req: NextRequest) {
  return handleAlightProxy(req, 'verify-account', verifyAccountSchema, (data) => ({
    ...data,
    rawLink: normalizeMagicLink(String(data.rawLink)),
  }));
}
