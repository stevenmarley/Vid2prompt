/**
 * Gemini AI Service — Barrel Export
 *
 * Re-exports all public functions so that existing imports like:
 *   import { analyzeVideo } from '@/lib/gemini'
 * continue to work without any changes to consuming code.
 */

// Client & constants
export { getAI, DEFAULT_MODEL, INLINE_DATA_LIMIT_BYTES, MAX_PROCESSING_TIME_MS } from './client';

// Schemas
export { ANALYSIS_SCHEMA } from './schemas';

// Video analysis
export { analyzeVideo, analyzeUrl, sanitizeResult, getYouTubeId, downloadYouTubeVideo } from './video-analysis';

// Image generation
export { generateImage } from './image-generation';

// Video generation
export { generateVideo } from './video-generation';

// Grounded search
export { searchGrounding } from './search';

// Prompt variations
export { generatePromptVariations } from './variations';

// Audio analysis
export { analyzeAudioOnly } from './audio-analysis';

// Image-to-prompt
export { analyzeImageForPrompt } from './image-to-prompt';

// Cleanup utilities
export { cleanupEmptyValues, cleanupScene } from './cleanup';

// Prompt builder
export { buildAnalysisPrompt } from './prompts';
