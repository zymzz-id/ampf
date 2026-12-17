import { NextRequest } from 'next/server';
import { sendMagicLinkSchema } from '@/lib/schemas';
import { handleAlightProxy } from '@/lib/route-helper';

export async function POST(req: NextRequest) {
  return handleAlightProxy(req, 'send-magiclink', sendMagicLinkSchema);
}
