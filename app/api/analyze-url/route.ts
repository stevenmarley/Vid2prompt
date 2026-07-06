import { NextResponse } from 'next/server';
import { checkLimits, geminiErrorResponse } from '@/lib/api-helpers';
import { validateUrl, validatePlatform } from '@/lib/validators';
import { analyzeUrl } from '@/lib/gemini';

export async function POST(request: Request) {
  try {
    const limits = checkLimits(request);
    if (!limits.allowed) return limits.response!;

    const body = await request.json();
    const { url, platform: rawPlatform = 'General' } = body;

    // Validate URL
    const urlValidation = validateUrl(url);
    if (!urlValidation.valid) {
      return NextResponse.json({
        success: false,
        error: urlValidation.error,
        message: urlValidation.message
      }, { status: 400 });
    }

    const platform = validatePlatform(rawPlatform);
    // Uses DEFAULT_MODEL from client.ts (gemini-3.5-flash)
    const result = await analyzeUrl(url, platform);

    return NextResponse.json({
      success: true,
      data: result,
      quota: limits.quotaInfo
    });
  } catch (error) {
    console.error('URL analysis error:', error);
    return geminiErrorResponse(
      error,
      'Analysis failed',
      'An unexpected error occurred during URL analysis.'
    );
  }
}
