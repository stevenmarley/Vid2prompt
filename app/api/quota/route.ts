import { NextResponse } from 'next/server';
import { getQuotaStatus, getClientIP } from '@/lib/rate-limiter';

export async function GET(request: Request) {
  const clientIP = getClientIP(request);
  const quota = getQuotaStatus(clientIP);

  return NextResponse.json({
    success: true,
    quota
  });
}
