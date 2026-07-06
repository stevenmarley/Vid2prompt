import { NextResponse } from 'next/server';
import { checkLimits, geminiErrorResponse, saveUploadedFile, cleanupFile } from '@/lib/api-helpers';
import { analyzeImageForPrompt } from '@/lib/gemini';
import { validateImageFile } from '@/lib/validators';

export async function POST(request: Request) {
  let filePath: string | undefined;

  try {
    const limits = checkLimits(request);
    if (!limits.allowed) return limits.response!;

    const formData = await request.formData();
    const file = formData.get('image') as File | null;
    const model = (formData.get('model') as string) || 'gemini-2.0-flash-exp';

    if (!file) {
      return NextResponse.json({
        success: false,
        error: 'No image provided',
        message: 'Please upload an image file to analyze.'
      }, { status: 400 });
    }

    // Use centralized validator for MIME type + size checks
    const validation = validateImageFile(file);
    if (!validation.valid) {
      return NextResponse.json({
        success: false,
        error: validation.error,
        message: validation.message,
      }, { status: 400 });
    }

    filePath = await saveUploadedFile(file);
    const result = await analyzeImageForPrompt(filePath, file.type, model);

    return NextResponse.json({
      success: true,
      data: result,
      quota: limits.quotaInfo
    });
  } catch (error) {
    console.error('Image prompt analysis error:', error);
    return geminiErrorResponse(
      error,
      'Analysis failed',
      'An unexpected error occurred during image analysis.'
    );
  } finally {
    cleanupFile(filePath);
  }
}

