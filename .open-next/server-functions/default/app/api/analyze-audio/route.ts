import { NextResponse } from 'next/server';
import { checkLimits, geminiErrorResponse, saveUploadedFile, cleanupFile } from '@/lib/api-helpers';
import { validateVideoFile } from '@/lib/validators';
import { analyzeAudioOnly } from '@/lib/gemini';

export async function POST(request: Request) {
  let filePath: string | undefined;

  try {
    const limits = checkLimits(request);
    if (!limits.allowed) return limits.response!;

    const formData = await request.formData();
    const file = formData.get('video') as File | null;

    if (!file) {
      return NextResponse.json({
        success: false,
        error: 'No file uploaded',
        message: 'Please upload a video file.'
      }, { status: 400 });
    }

    const validation = validateVideoFile(file);
    if (!validation.valid) {
      return NextResponse.json({
        success: false,
        error: validation.error,
        message: validation.message
      }, { status: 400 });
    }

    filePath = await saveUploadedFile(file);
    const result = await analyzeAudioOnly(filePath, file.type);

    return NextResponse.json({
      success: true,
      data: result,
      quota: limits.quotaInfo
    });
  } catch (error) {
    console.error('Audio analysis error:', error);
    return geminiErrorResponse(
      error,
      'Audio analysis failed',
      'An unexpected error occurred during audio analysis.'
    );
  } finally {
    cleanupFile(filePath);
  }
}
