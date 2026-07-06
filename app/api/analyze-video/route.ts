import { NextResponse } from 'next/server';
import { checkLimits, geminiErrorResponse, saveUploadedFile, cleanupFile } from '@/lib/api-helpers';
import { validateVideoFile, validatePlatform } from '@/lib/validators';
import { analyzeVideo } from '@/lib/gemini';

export async function POST(request: Request) {
  let filePath: string | undefined;

  try {
    // Check rate limits and quota
    const limits = checkLimits(request);
    if (!limits.allowed) return limits.response!;

    // Parse form data
    const formData = await request.formData();
    const file = formData.get('video') as File | null;
    const platform = validatePlatform(formData.get('platform') as string || 'General');
    const model = (formData.get('model') as string) || 'gemini-3.1-pro-preview';

    // Validate video file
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

    // Save file to temp
    filePath = await saveUploadedFile(file);

    // Analyze with Gemini
    const result = await analyzeVideo(filePath, file.type, platform, model);

    return NextResponse.json({
      success: true,
      data: result,
      quota: limits.quotaInfo
    });
  } catch (error) {
    console.error('Video analysis error:', error);
    return geminiErrorResponse(
      error,
      'Analysis failed',
      'An unexpected error occurred during video analysis.'
    );
  } finally {
    cleanupFile(filePath);
  }
}

// App Router route segment config for large file uploads
export const maxDuration = 120; // seconds
