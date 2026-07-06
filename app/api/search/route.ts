import { NextResponse } from 'next/server';
import { checkLimits, geminiErrorResponse } from '@/lib/api-helpers';
import { validatePrompt } from '@/lib/validators';
import { searchGrounding } from '@/lib/gemini';

export async function POST(request: Request) {
  try {
    const limits = checkLimits(request);
    if (!limits.allowed) return limits.response!;

    const body = await request.json();
    const { prompt } = body;

    const promptValidation = validatePrompt(prompt);
    if (!promptValidation.valid) {
      return NextResponse.json({
        success: false,
        error: promptValidation.error,
        message: promptValidation.message
      }, { status: 400 });
    }

    const result = await searchGrounding(prompt);

    return NextResponse.json({
      success: true,
      data: result,
      quota: limits.quotaInfo
    });
  } catch (error) {
    console.error('Search error:', error);
    return geminiErrorResponse(
      error,
      'Search failed',
      'An unexpected error occurred during search.'
    );
  }
}
