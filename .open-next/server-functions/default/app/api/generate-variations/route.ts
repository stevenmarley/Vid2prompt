import { NextResponse } from 'next/server';
import { checkLimits, geminiErrorResponse } from '@/lib/api-helpers';
import { generatePromptVariations } from '@/lib/gemini';

export async function POST(request: Request) {
  try {
    const limits = checkLimits(request);
    if (!limits.allowed) return limits.response!;

    const body = await request.json();
    const { analysisResult, platform = 'General' } = body;

    if (!analysisResult) {
      return NextResponse.json({
        success: false,
        error: 'Missing analysis result',
        message: 'Please provide an analysisResult object to generate variations from.'
      }, { status: 400 });
    }

    const variations = await generatePromptVariations(analysisResult, platform);

    return NextResponse.json({
      success: true,
      data: variations,
      quota: limits.quotaInfo
    });
  } catch (error) {
    console.error('Variations generation error:', error);
    return geminiErrorResponse(
      error,
      'Variation generation failed',
      'An unexpected error occurred while generating variations.'
    );
  }
}
