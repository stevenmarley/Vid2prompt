/**
 * Daily Quota Rate Limiter
 * Tracks requests per IP and enforces daily limits
 * Adapted from Express middleware to standalone functions for Next.js API routes
 */

// In-memory storage (resets on server restart)
const quotaStore = new Map<string, { count: number; resetAt: number }>();

// Get midnight UTC timestamp for quota reset
const getMidnightUTC = (): number => {
  const now = new Date();
  const midnight = new Date(Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1,
    0, 0, 0, 0
  ));
  return midnight.getTime();
};

// Clean up expired entries periodically
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [ip, data] of quotaStore.entries()) {
      if (now >= data.resetAt) {
        quotaStore.delete(ip);
      }
    }
  }, 60000); // Clean every minute
}

export interface QuotaInfo {
  limit: number;
  used: number;
  remaining: number;
  resetAt: string;
}

export interface QuotaCheckResult {
  allowed: boolean;
  quotaInfo: QuotaInfo;
  error?: string;
  message?: string;
}

/**
 * Check and consume daily quota for a given IP
 */
export function checkAndConsumeQuota(clientIP: string): QuotaCheckResult {
  const dailyLimit = parseInt(process.env.DAILY_QUOTA || '100') || 100;
  const now = Date.now();

  // Get or create quota entry for this IP
  let quotaData = quotaStore.get(clientIP);

  if (!quotaData || now >= quotaData.resetAt) {
    // New day or first request - reset quota
    quotaData = {
      count: 0,
      resetAt: getMidnightUTC()
    };
  }

  // Check if quota exceeded
  if (quotaData.count >= dailyLimit) {
    const resetIn = Math.ceil((quotaData.resetAt - now) / 1000 / 60); // minutes
    return {
      allowed: false,
      quotaInfo: {
        limit: dailyLimit,
        used: quotaData.count,
        remaining: 0,
        resetAt: new Date(quotaData.resetAt).toISOString()
      },
      error: 'Daily quota exceeded',
      message: `You've reached your daily limit of ${dailyLimit} requests. Your quota will reset in approximately ${resetIn} minutes.`
    };
  }

  // Increment counter
  quotaData.count++;
  quotaStore.set(clientIP, quotaData);

  return {
    allowed: true,
    quotaInfo: {
      limit: dailyLimit,
      used: quotaData.count,
      remaining: dailyLimit - quotaData.count,
      resetAt: new Date(quotaData.resetAt).toISOString()
    }
  };
}

/**
 * Get quota status without consuming it
 */
export function getQuotaStatus(clientIP: string): QuotaInfo {
  const dailyLimit = parseInt(process.env.DAILY_QUOTA || '100') || 100;
  const quotaData = quotaStore.get(clientIP);

  if (!quotaData || Date.now() >= quotaData.resetAt) {
    return {
      limit: dailyLimit,
      used: 0,
      remaining: dailyLimit,
      resetAt: new Date(getMidnightUTC()).toISOString()
    };
  }

  return {
    limit: dailyLimit,
    used: quotaData.count,
    remaining: Math.max(0, dailyLimit - quotaData.count),
    resetAt: new Date(quotaData.resetAt).toISOString()
  };
}

// ============================================
// Per-minute AI rate limiter
// ============================================

const aiRateStore = new Map<string, { count: number; windowStart: number }>();

/**
 * Check AI-specific rate limit (per-minute)
 */
export function checkAIRateLimit(clientIP: string): { allowed: boolean; message?: string } {
  const limit = parseInt(process.env.GEMINI_RATE_LIMIT || '10') || 10;
  const windowMs = 60 * 1000; // 1 minute
  const now = Date.now();

  let rateData = aiRateStore.get(clientIP);

  if (!rateData || (now - rateData.windowStart) >= windowMs) {
    rateData = { count: 0, windowStart: now };
  }

  if (rateData.count >= limit) {
    return {
      allowed: false,
      message: 'Too many AI requests. Please wait before analyzing another video.'
    };
  }

  rateData.count++;
  aiRateStore.set(clientIP, rateData);

  return { allowed: true };
}

/**
 * Get client IP from Next.js request headers
 */
export function getClientIP(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return request.headers.get('x-real-ip') || '127.0.0.1';
}
