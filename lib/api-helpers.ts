/**
 * Shared API route utilities
 * Helper functions to reduce boilerplate in Next.js API routes
 */

import { NextResponse } from 'next/server';
import { checkAndConsumeQuota, checkAIRateLimit, getClientIP, type QuotaInfo } from './rate-limiter';
import { classifyGeminiError } from './validators';

// Note: fs, path, and os are imported dynamically inside functions that need them,
// for Cloudflare Workers compatibility.

/**
 * Check rate limits and quota, return error response if exceeded
 */
export function checkLimits(request: Request): {
  allowed: boolean;
  response?: NextResponse;
  quotaInfo?: QuotaInfo;
  clientIP: string;
} {
  const clientIP = getClientIP(request);

  // Check AI rate limit
  const rateCheck = checkAIRateLimit(clientIP);
  if (!rateCheck.allowed) {
    return {
      allowed: false,
      clientIP,
      response: NextResponse.json({
        success: false,
        error: 'AI rate limit exceeded',
        message: rateCheck.message
      }, { status: 429 })
    };
  }

  // Check daily quota
  const quotaCheck = checkAndConsumeQuota(clientIP);
  if (!quotaCheck.allowed) {
    return {
      allowed: false,
      clientIP,
      response: NextResponse.json({
        success: false,
        error: quotaCheck.error,
        message: quotaCheck.message,
        quota: quotaCheck.quotaInfo
      }, { status: 429 })
    };
  }

  return {
    allowed: true,
    clientIP,
    quotaInfo: quotaCheck.quotaInfo
  };
}

/**
 * Create an error response from a Gemini error
 */
export function geminiErrorResponse(
  error: unknown,
  fallbackError: string,
  fallbackMessage: string,
  quota?: QuotaInfo
): NextResponse {
  const classified = classifyGeminiError(
    error as Record<string, unknown>,
    fallbackError,
    fallbackMessage
  );

  return NextResponse.json({
    success: false,
    error: classified.error,
    message: classified.message,
    quota
  }, { status: classified.statusCode });
}

/**
 * Save an uploaded file to a temporary location and return the path
 */
export async function saveUploadedFile(file: File): Promise<string> {
  const fs = await import('fs/promises');
  const path = await import('path');
  const os = await import('os');

  const uploadDir = path.join(os.tmpdir(), 'v2p-uploads');
  await fs.mkdir(uploadDir, { recursive: true });

  const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
  const ext = path.extname(file.name) || '.tmp';
  const filePath = path.join(uploadDir, uniqueSuffix + ext);

  const arrayBuffer = await file.arrayBuffer();
  await fs.writeFile(filePath, Buffer.from(arrayBuffer));

  return filePath;
}

/**
 * Clean up a temporary file
 */
export async function cleanupFile(filePath: string | null | undefined): Promise<void> {
  try {
    if (filePath) {
      const fs = await import('fs/promises');
      await fs.unlink(filePath);
    }
  } catch (e) {
    // File might not exist — that's fine
    if ((e as NodeJS.ErrnoException).code !== 'ENOENT') {
      console.warn('Failed to cleanup file:', (e as Error).message);
    }
  }
}

