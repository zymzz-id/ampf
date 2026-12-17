import { NextRequest } from 'next/server';
import { applyPremiumSchema } from '@/lib/schemas';
import { handleAlightProxy } from '@/lib/route-helper';

export async function POST(req: NextRequest) {
  return handleAlightProxy(req, 'apply-premium', applyPremiumSchema);
}
