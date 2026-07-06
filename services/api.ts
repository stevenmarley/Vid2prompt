/**
 * API Client for Video-To-Prompt
 * Now uses same-origin requests (Next.js API routes)
 */

import { AnalysisResult, Platform, PromptVariation, AudioAnalysis } from "@/types";

/**
 * Custom error class for API errors
 */
class APIError extends Error {
  status?: number;
  quota?: { limit: number; used: number; remaining: number; resetAt: string };

  constructor(
    message: string,
    status?: number,
    quota?: { limit: number; used: number; remaining: number; resetAt: string }
  ) {
    super(message);
    this.name = 'APIError';
    this.status = status;
    this.quota = quota;
  }
}

/**
 * Helper to make API requests
 */
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<{ data: T; quota?: Record<string, unknown> }> {
  const response = await fetch(endpoint, {
    ...options,
    headers: {
      ...options.headers,
    },
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new APIError(
      result.message || 'An error occurred',
      response.status,
      result.quota
    );
  }

  return { data: result.data, quota: result.quota };
}

/**
 * Analyze a video file
 */
export const analyzeVideo = async (
  file: File,
  platform: Platform = 'General',
  onProgress?: (status: string) => void,
  geminiModel: string = 'gemini-3.1-pro-preview'
): Promise<AnalysisResult> => {
  if (onProgress) onProgress('Uploading video to server...');

  const formData = new FormData();
  formData.append('video', file);
  formData.append('platform', platform);
  formData.append('model', geminiModel);

  if (onProgress) onProgress('Analyzing with Gemini AI...');

  const { data } = await apiRequest<AnalysisResult>('/api/analyze-video', {
    method: 'POST',
    body: formData,
  });

  if (onProgress) onProgress('Finalizing analysis...');

  return data;
};

/**
 * Analyze a URL (YouTube or direct video link)
 */
export const analyzeUrl = async (
  url: string,
  platform: Platform = 'General',
  onProgress?: (status: string) => void,
  geminiModel: string = 'gemini-3.1-pro-preview'
): Promise<AnalysisResult> => {
  if (onProgress) onProgress('Searching for video context...');

  const { data } = await apiRequest<AnalysisResult>('/api/analyze-url', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ url, platform, model: geminiModel }),
  });

  if (onProgress) onProgress('Formatting analysis...');

  return data;
};

/**
 * Check current quota status
 */
export const getQuotaStatus = async () => {
  const { data } = await apiRequest<{
    limit: number;
    used: number;
    remaining: number;
    resetAt: string;
  }>('/api/quota', {
    method: 'GET',
  });

  return data;
};

/**
 * Generate 3 prompt variations from an existing analysis
 */
export const generateVariations = async (
  analysisResult: AnalysisResult,
  platform: Platform = 'General'
): Promise<PromptVariation[]> => {
  const { data } = await apiRequest<PromptVariation[]>('/api/generate-variations', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ analysisResult, platform }),
  });

  return data;
};

/**
 * Analyze audio content from a video file
 */
export const analyzeAudio = async (
  file: File,
  onProgress?: (status: string) => void
): Promise<AudioAnalysis> => {
  if (onProgress) onProgress('Uploading for audio analysis...');

  const formData = new FormData();
  formData.append('video', file);

  if (onProgress) onProgress('Extracting audio information...');

  const { data } = await apiRequest<AudioAnalysis>('/api/analyze-audio', {
    method: 'POST',
    body: formData,
  });

  if (onProgress) onProgress('Finalizing audio analysis...');

  return data;
};
