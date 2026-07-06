/**
 * Request Validation utilities
 * Converted from Express middleware to standalone functions for Next.js API routes
 */

// Allowed video MIME types
const ALLOWED_VIDEO_TYPES = [
  'video/mp4',
  'video/mpeg',
  'video/quicktime',
  'video/x-msvideo',
  'video/x-flv',
  'video/webm',
  'video/x-ms-wmv',
  'video/3gpp',
  'video/3gpp2'
];

// Allowed image MIME types
const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp'
];

// Configurable limits
const MAX_VIDEO_SIZE = (parseInt(process.env.MAX_VIDEO_SIZE_MB || '100') || 100) * 1024 * 1024;
const MAX_IMAGE_SIZE = 20 * 1024 * 1024; // 20MB
const MAX_VIDEO_DURATION_SECONDS = parseInt(process.env.MAX_VIDEO_DURATION_SECONDS || '300') || 300;

export const LIMITS = {
  maxVideoDurationSeconds: MAX_VIDEO_DURATION_SECONDS,
  maxVideoSizeMB: MAX_VIDEO_SIZE / 1024 / 1024,
  maxImageSizeMB: MAX_IMAGE_SIZE / 1024 / 1024
};

export interface ValidationResult {
  valid: boolean;
  error?: string;
  message?: string;
}

/**
 * Validate video file
 */
export function validateVideoFile(file: File): ValidationResult {
  if (!file) {
    return { valid: false, error: 'No file uploaded', message: 'Please upload a video file.' };
  }

  if (!ALLOWED_VIDEO_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: 'Invalid file type',
      message: `Unsupported video format: ${file.type}. Allowed formats: MP4, MPEG, MOV, AVI, FLV, WEBM, WMV, 3GPP.`
    };
  }

  if (file.size > MAX_VIDEO_SIZE) {
    return {
      valid: false,
      error: 'File too large',
      message: `Video size (${(file.size / 1024 / 1024).toFixed(2)} MB) exceeds the ${LIMITS.maxVideoSizeMB}MB limit.`
    };
  }

  return { valid: true };
}

/**
 * Validate image file
 */
export function validateImageFile(file: File | null): ValidationResult {
  if (!file) {
    return { valid: true }; // Images are optional for some endpoints
  }

  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: 'Invalid file type',
      message: `Unsupported image format: ${file.type}. Allowed formats: JPEG, PNG, GIF, WEBP.`
    };
  }

  if (file.size > MAX_IMAGE_SIZE) {
    return {
      valid: false,
      error: 'File too large',
      message: `Image size (${(file.size / 1024 / 1024).toFixed(2)} MB) exceeds the 20MB limit.`
    };
  }

  return { valid: true };
}

/**
 * Validate URL input
 */
export function validateUrl(url: string): ValidationResult {
  if (!url || typeof url !== 'string') {
    return { valid: false, error: 'Invalid URL', message: 'Please provide a valid URL.' };
  }

  try {
    const parsed = new URL(url);
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      throw new Error('Invalid protocol');
    }
  } catch {
    return { valid: false, error: 'Invalid URL', message: 'Please provide a valid HTTP or HTTPS URL.' };
  }

  return { valid: true };
}

/**
 * Validate prompt input
 */
export function validatePrompt(prompt: string): ValidationResult {
  if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
    return { valid: false, error: 'Invalid prompt', message: 'Please provide a valid prompt.' };
  }

  if (prompt.length > 10000) {
    return { valid: false, error: 'Prompt too long', message: 'Prompt must be less than 10,000 characters.' };
  }

  return { valid: true };
}

/**
 * Validate platform selection
 */
export function validatePlatform(platform: string): string {
  const validPlatforms = [
    'General', 'Midjourney', 'Stable Diffusion', 'Runway',
    'Pika', 'Sora', 'Kling', 'YouTube Shorts', 'FLUX', 'Veo'
  ];

  return validPlatforms.includes(platform) ? platform : 'General';
}

/**
 * Classify Gemini API errors into user-friendly responses
 */
export function classifyGeminiError(
  error: Record<string, unknown> | Error | null,
  fallbackError: string,
  fallbackMessage: string
): { statusCode: number; error: string; message: string } {
  const safeStringify = (value: unknown): string => {
    try { return JSON.stringify(value); } catch { return String(value); }
  };

  const err = error as Record<string, unknown> | null;
  const details = [
    err?.message,
    err?.status,
    err?.code,
    err?.name,
    safeStringify(err?.details),
    safeStringify(err?.error),
    safeStringify(err)
  ].filter(Boolean).join(' ');

  if (/API_KEY_INVALID|api key expired|api key invalid|invalid api key/i.test(details)) {
    return {
      statusCode: 401,
      error: 'Gemini API key invalid',
      message: 'The configured GEMINI_API_KEY is expired or invalid. Create a new key in Google AI Studio, update .env.local, and restart the server.'
    };
  }

  if (/RESOURCE_EXHAUSTED|quota exceeded|rate limit|too many requests|429/i.test(details)) {
    return {
      statusCode: 429,
      error: 'Gemini quota exceeded',
      message: 'Gemini API quota or rate limit has been reached. Wait for reset or increase quota, then retry.'
    };
  }

  if (/503|overloaded|high demand|unavailable/i.test(details)) {
    return {
      statusCode: 503,
      error: 'Gemini API Overloaded',
      message: 'The Gemini API is currently experiencing unusually high demand. Please try again in a few minutes.'
    };
  }

  return {
    statusCode: 500,
    error: fallbackError,
    message: (err?.message as string) || fallbackMessage
  };
}
