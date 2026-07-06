import { NextResponse } from 'next/server';
import { checkLimits, geminiErrorResponse, saveUploadedFile, cleanupFile } from '@/lib/api-helpers';
import { validatePrompt } from '@/lib/validators';
import { generateImage } from '@/lib/gemini';

export async function POST(request: Request) {
  let filePath: string | null = null;

  try {
    const limits = checkLimits(request);
    if (!limits.allowed) return limits.response!;

    const formData = await request.formData();
    const file = formData.get('image') as File | null;
    const prompt = formData.get('prompt') as string;
    const aspectRatio = (formData.get('aspectRatio') as string) || '1:1';
    const imageSize = (formData.get('imageSize') as string) || 'medium';

    // Validate prompt
    const promptValidation = validatePrompt(prompt);
    if (!promptValidation.valid) {
      return NextResponse.json({
        success: false,
        error: promptValidation.error,
        message: promptValidation.message
      }, { status: 400 });
    }

    // Save reference image if provided
    if (file) {
      filePath = await saveUploadedFile(file);
    }

    const result = await generateImage(prompt, aspectRatio, imageSize, filePath || null);

    return NextResponse.json({
      success: true,
      data: {
        imageData: `data:${result.mimeType};base64,${result.data}`,
        mimeType: result.mimeType
      },
      quota: limits.quotaInfo
    });
  } catch (error) {
    console.error('Image generation error:', error);
    return geminiErrorResponse(
      error,
      'Generation failed',
      'An unexpected error occurred during image generation.'
    );
  } finally {
    cleanupFile(filePath);
  }
}
