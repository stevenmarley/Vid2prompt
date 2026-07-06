/**
 * Gemini AI Client
 * Shared initialization, constants, and utility functions
 */

import { GoogleGenAI } from "@google/genai";
import path from 'path';

// --- Constants ---
export const INLINE_DATA_LIMIT_BYTES = 20 * 1024 * 1024; // 20MB limit for inline base64
export const MAX_PROCESSING_TIME_MS = 600_000; // 10 minutes max wait time
export const DEFAULT_MODEL = 'gemini-3.1-pro-preview';

// --- AI Client ---

/** Lazily creates a GoogleGenAI client using the GEMINI_API_KEY env var */
export const getAI = (): GoogleGenAI =>
  new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// --- Shared Utilities ---

/**
 * Upload a file to Google AI and wait until processing is complete.
 * Used by video-analysis, audio-analysis, etc.
 */
export async function uploadAndWaitForProcessing(
  ai: GoogleGenAI,
  filePath: string,
  mimeType: string
): Promise<{ name: string; uri: string; mimeType: string; sizeBytes?: number }> {
  console.log('Uploading file to Gemini...');
  const uploadResult = await ai.files.upload({
    file: filePath,
    config: {
      displayName: path.basename(filePath),
      mimeType,
    },
  });

  let fileState = uploadResult.state;
  let currentFile = uploadResult;
  let attempts = 0;
  const startTime = Date.now();

  while (fileState === 'PROCESSING') {
    const elapsedTime = Date.now() - startTime;
    if (elapsedTime > MAX_PROCESSING_TIME_MS) {
      throw new Error(
        "Video processing timed out. The file might be too complex or the service is temporarily busy. Please try a shorter clip."
      );
    }

    console.log('Processing video on Google Cloud...');
    const delay = Math.min(2000 + attempts * 500, 10_000);
    await new Promise((resolve) => setTimeout(resolve, delay));
    attempts++;

    currentFile = await ai.files.get({ name: uploadResult.name! });
    fileState = currentFile.state;

    if (fileState === 'FAILED') {
      throw new Error(
        "Video processing failed by Google AI. The file format might be corrupted or unsupported."
      );
    }
  }

  return {
    name: uploadResult.name!,
    uri: uploadResult.uri!,
    mimeType: uploadResult.mimeType!,
    sizeBytes: (currentFile as Record<string, unknown>).sizeBytes as number | undefined,
  };
}

/**
 * Delete a file from Gemini storage (best-effort, non-throwing).
 */
export async function deleteUploadedFile(ai: GoogleGenAI, name: string): Promise<void> {
  try {
    await ai.files.delete({ name });
  } catch (e) {
    console.warn('Failed to delete uploaded file from Gemini:', (e as Error).message);
  }
}
