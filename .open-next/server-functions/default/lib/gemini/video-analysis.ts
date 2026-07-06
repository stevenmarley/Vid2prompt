/**
 * Video Analysis
 * Core video analysis, URL analysis, YouTube download, and result sanitization
 */

import { getAI, DEFAULT_MODEL, uploadAndWaitForProcessing, deleteUploadedFile, MAX_PROCESSING_TIME_MS } from './client';
import { ANALYSIS_SCHEMA } from './schemas';
import { cleanupEmptyValues, cleanupScene } from './cleanup';
import { buildAnalysisPrompt } from './prompts';

// Note: fs, path, os, and @distube/ytdl-core are imported dynamically inside
// the functions that need them, for Cloudflare Workers compatibility.

// --- YouTube Helpers ---

/** Extract YouTube video ID from a URL */
export const getYouTubeId = (url: string): string | null => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    if (match && match[2].length === 11) return match[2];

    const shortsExp = /youtube\.com\/shorts\/([a-zA-Z0-9_-]+)/;
    const shortsMatch = url.match(shortsExp);
    return shortsMatch ? shortsMatch[1] : null;
};

/**
 * Downloads a YouTube video to a temporary file.
 * Checks duration against limit before downloading.
 * NOTE: This function requires Node.js and will not work on Cloudflare Workers.
 */
export const downloadYouTubeVideo = async (url: string): Promise<string> => {
    // Dynamic imports for Node.js-only modules
    const fs = await import('fs');
    const path = await import('path');
    const os = await import('os');
    const ytdl = (await import('@distube/ytdl-core')).default;

    console.log(`Getting video info for: ${url}`);

    try {
        const videoId = getYouTubeId(url);
        if (!videoId) throw new Error("Invalid YouTube URL");

        const info = await ytdl.getInfo(url);
        const durationSeconds = parseInt(info.videoDetails.lengthSeconds) || 0;
        const maxDuration = parseInt(process.env.MAX_VIDEO_DURATION_SECONDS || '300') || 300;

        console.log(`Video duration: ${Math.floor(durationSeconds / 60)}:${(durationSeconds % 60).toString().padStart(2, '0')}`);
        console.log(`Max allowed: ${Math.floor(maxDuration / 60)} minutes`);

        if (durationSeconds > maxDuration) {
            const maxMinutes = Math.floor(maxDuration / 60);
            const vidMinutes = Math.floor(durationSeconds / 60);
            const vidSeconds = durationSeconds % 60;
            throw new Error(`Video is too long (${vidMinutes}:${vidSeconds.toString().padStart(2, '0')}). Maximum allowed duration is ${maxMinutes} minutes. Please use a shorter clip.`);
        }

        const tempDir = path.join(os.tmpdir(), 'v2p-downloads');
        if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

        const filename = `${videoId}-${Date.now()}.mp4`;
        const filePath = path.join(tempDir, filename);

        console.log("Starting download...");

        return new Promise((resolve, reject) => {
            const stream = ytdl(url, {
                quality: '18', // 360p MP4 — good balance of speed/compatibility
                filter: 'audioandvideo',
            });

            stream.pipe(fs.createWriteStream(filePath))
                .on('finish', () => {
                    console.log(`Download completed: ${filePath}`);
                    resolve(filePath);
                })
                .on('error', (err: Error) => {
                    console.error("Download failed:", err);
                    reject(err);
                });
        });
    } catch (e) {
        throw new Error(`Failed to download YouTube video: ${(e as Error).message}`);
    }
};

// --- Result Sanitization ---

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyObj = Record<string, any>;

/**
 * Sanitize and normalize the AI response into a consistent structure.
 */
export const sanitizeResult = (parsed: AnyObj, platform: string, sourceType: string, sourceUrl?: string): AnyObj => {
    const result: AnyObj = {
        description: parsed.description || 'No description generated.',
        duration: parsed.duration || 'Unknown',
        technical: {
            aspectRatio: parsed.technical?.aspectRatio || 'Unknown',
            cameraMoves: parsed.technical?.cameraMoves || 'None',
            cameraTexture: parsed.technical?.cameraTexture || 'Standard',
            fps: parsed.technical?.fps || 'Unknown',
            framing: parsed.technical?.framing || 'Unknown',
            lens: parsed.technical?.lens || 'Unknown',
            resolution: parsed.technical?.resolution || 'Unknown',
            videoType: parsed.technical?.videoType || 'Unknown',
        },
        style: {
            aesthetic: parsed.style?.aesthetic || 'Unknown',
            cameraAngle: parsed.style?.cameraAngle || 'Eye-level',
            colorGrade: parsed.style?.colorGrade || 'Standard',
            lighting: parsed.style?.lighting || 'Standard',
            mood: parsed.style?.mood || 'Neutral',
            palette: parsed.style?.palette || 'Standard',
            roomStyle: parsed.style?.roomStyle || 'Unknown',
            visualStyle: parsed.style?.visualStyle || 'Standard',
        },
        content: {
            actions: parsed.content?.actions || 'None',
            characters: parsed.content?.characters || 'None',
            emotions: parsed.content?.emotions || 'None',
            particles: parsed.content?.particles || 'None',
            physics: parsed.content?.physics || 'Standard',
            textDetected: parsed.content?.textDetected || 'None',
        },
        audio: {
            dialogue: parsed.audio?.dialogue || 'None',
            musicMood: parsed.audio?.musicMood || 'None',
            sfx: parsed.audio?.sfx || 'None',
            speaker: parsed.audio?.speaker || 'None',
            volume: parsed.audio?.volume || 'None',
        },
        generation: {
            avoid: parsed.generation?.avoid || 'None',
            globalConstraints: parsed.generation?.globalConstraints || 'None',
            negativePrompts: parsed.generation?.negativePrompts || 'None',
            prompt: parsed.generation?.prompt || parsed.description || 'Prompt generation failed.',
            transitions: parsed.generation?.transitions || 'None',
        },
        scenes: Array.isArray(parsed.scenes)
            ? parsed.scenes.map((scene: AnyObj, idx: number) => ({
                id: scene.id ?? idx + 1,
                start: scene.start || '0:00',
                end: scene.end || 'Unknown',
                action: scene.action || 'None',
                camera: scene.camera || 'Static',
                description: scene.description || 'No description',
                lighting: scene.lighting || 'Standard',
                transition: scene.transition || 'Cut',
                vfx: scene.vfx || 'None',
                prompt: scene.prompt || scene.description || 'Scene prompt not generated',
                detectedElements: scene.detectedElements || [],
                sceneContext: scene.sceneContext || 'Unknown',
                dominantColors: scene.dominantColors || 'Standard palette',
                textContent: scene.textContent || 'None',
                audioContext: scene.audioContext || 'Not analyzed',
                motionIntensity: scene.motionIntensity || 'moderate',
                uniqueAttributes: scene.uniqueAttributes || [],

                // === ADVANCED DETECTION FIELDS ===
                ...(scene.composition ? { composition: scene.composition } : {}),
                ...(scene.motion_dynamics ? { motion_dynamics: scene.motion_dynamics } : {}),
                ...(Array.isArray(scene.detected_brands) && scene.detected_brands.length > 0
                    ? { detected_brands: scene.detected_brands } : {}),
                ...(Array.isArray(scene.detected_text) && scene.detected_text.length > 0
                    ? { detected_text: scene.detected_text } : {}),
                ...(scene.body_language ? { body_language: scene.body_language } : {}),
                ...(scene.emotional_context ? { emotional_context: scene.emotional_context } : {}),
                ...(scene.technical_quality ? { technical_quality: scene.technical_quality } : {}),
                ...(scene.effects_detected ? { effects_detected: scene.effects_detected } : {}),
                ...(scene.scene_type ? { scene_type: scene.scene_type } : {}),
                ...(scene.content_category ? { content_category: scene.content_category } : {}),
                ...(scene.era_period && scene.era_period !== 'Unknown' ? { era_period: scene.era_period } : {}),
                ...(scene.cultural_context && scene.cultural_context !== 'none specific' ? { cultural_context: scene.cultural_context } : {}),
                ...(scene.scale ? { scale: scene.scale } : {}),

                technical: {
                    cameraMoves: scene.technical?.cameraMoves || 'None',
                    cameraTexture: scene.technical?.cameraTexture || 'Standard',
                    framing: scene.technical?.framing || 'Unknown',
                    lens: scene.technical?.lens || 'Unknown',
                    aspectRatio: scene.technical?.aspectRatio || parsed.technical?.aspectRatio || 'Unknown',
                    fps: scene.technical?.fps || parsed.technical?.fps || 'Unknown',
                },
                style: {
                    colorGrade: scene.style?.colorGrade || 'Standard',
                    lighting: scene.style?.lighting || scene.lighting || 'Standard',
                    mood: scene.style?.mood || 'Neutral',
                    aesthetic: scene.style?.aesthetic || parsed.style?.aesthetic || 'Standard',
                    visualStyle: scene.style?.visualStyle || parsed.style?.visualStyle || 'Standard',
                },
                content: {
                    characters: Array.isArray(scene.content?.characters)
                        ? scene.content.characters
                        : (scene.content?.characters ? [{ identity: scene.content.characters }] : []),
                    actions: scene.content?.actions && typeof scene.content.actions === 'object'
                        ? scene.content.actions
                        : { primary_action: scene.content?.actions || scene.action || 'None' },
                    objects: Array.isArray(scene.content?.objects)
                        ? scene.content.objects
                        : (scene.content?.objects ? [{ name: scene.content.objects }] : []),
                    environment_details: scene.content?.environment_details || {},
                    textures: scene.content?.textures || 'Not specified',
                    light_interaction: scene.content?.light_interaction || 'Not specified',
                    spatial_composition: scene.content?.spatial_composition || 'Not specified',
                },

                // Preserve additional dynamic properties
                ...Object.fromEntries(
                    Object.entries(scene).filter(([key]) =>
                        !['id', 'start', 'end', 'action', 'camera', 'description', 'lighting', 'transition', 'vfx', 'prompt', 'detectedElements', 'sceneContext', 'dominantColors', 'textContent', 'audioContext', 'motionIntensity', 'uniqueAttributes', 'technical', 'style', 'content', 'composition', 'motion_dynamics', 'detected_brands', 'detected_text', 'body_language', 'emotional_context', 'technical_quality', 'effects_detected', 'scene_type', 'content_category', 'era_period', 'cultural_context', 'scale'].includes(key)
                    )
                ),
            })).map(cleanupScene)
            : [],
    };

    return cleanupEmptyValues(result, true);
};

// --- Main Analysis Functions ---

/**
 * Analyze a video file using the Gemini SDK
 */
export const analyzeVideo = async (
    filePath: string,
    mimeType: string,
    platform = 'General',
    model = DEFAULT_MODEL,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
): Promise<any> => {
    const ai = getAI();

    const uploadResult = await uploadAndWaitForProcessing(ai, filePath, mimeType);
    const currentFile = await ai.files.get({ name: uploadResult.name });

    const modelId = model;
    console.log(`🎬 Analyzing video with ${modelId} (single-request mode)...`);
    console.log(`📊 File: ${uploadResult.name}, Size: ${(currentFile as AnyObj).sizeBytes ? Math.round((currentFile as AnyObj).sizeBytes / 1024 / 1024) + 'MB' : 'Unknown'}`);

    const systemInstruction = buildAnalysisPrompt(platform);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let response: any;
    let generateRetries = 0;
    const maxGenerateRetries = 3;

    while (generateRetries <= maxGenerateRetries) {
        try {
            response = await ai.models.generateContent({
                model: modelId,
                contents: {
                    parts: [
                        { fileData: { fileUri: uploadResult.uri, mimeType: uploadResult.mimeType } },
                        { text: "Analyze this video according to your instructions. Return comprehensive JSON." },
                    ],
                },
                config: {
                    systemInstruction,
                    responseMimeType: "application/json",
                    maxOutputTokens: 65536,
                    responseSchema: ANALYSIS_SCHEMA,
                    temperature: 0.2,
                },
            });
            break;
        } catch (error) {
            const err = error as AnyObj;
            const isOverloaded = err?.status === 503 ||
                err?.message?.includes('503') ||
                err?.message?.includes('overloaded') ||
                err?.message?.includes('high demand') ||
                err?.message?.includes('UNAVAILABLE');

            if (isOverloaded && generateRetries < maxGenerateRetries) {
                generateRetries++;
                const backoffTime = Math.pow(2, generateRetries) * 1500 + Math.random() * 1000;
                console.warn(`[Warning] Gemini API overloaded (503). Retrying in ${Math.round(backoffTime / 1000)}s... (Attempt ${generateRetries} of ${maxGenerateRetries})`);
                await new Promise((resolve) => setTimeout(resolve, backoffTime));
            } else {
                throw error;
            }
        }
    }

    if (response.text) {
        console.log('Finalizing analysis...');
        console.log(`Response length: ${response.text.length} characters`);

        let rawResult: AnyObj;
        try {
            rawResult = JSON.parse(response.text);
        } catch (parseError) {
            console.error('JSON Parse Error:', (parseError as Error).message);
            console.log('Attempting to recover truncated JSON...');

            let fixedJson = response.text;
            const openBraces = (fixedJson.match(/{/g) || []).length;
            const closeBraces = (fixedJson.match(/}/g) || []).length;
            const openBrackets = (fixedJson.match(/\[/g) || []).length;
            const closeBrackets = (fixedJson.match(/\]/g) || []).length;

            for (let i = 0; i < openBrackets - closeBrackets; i++) fixedJson += ']';
            for (let i = 0; i < openBraces - closeBraces; i++) fixedJson += '}';
            fixedJson = fixedJson.replace(/,(\s*[}\]])/g, '$1');

            try {
                rawResult = JSON.parse(fixedJson);
                console.log('Successfully recovered truncated JSON!');
            } catch {
                console.error('Failed to recover JSON');
                throw new Error(`Gemini returned malformed JSON. The video may be too complex for a single analysis. Try a shorter clip (under 3 minutes) or a simpler video.`);
            }
        }

        // Cleanup uploaded file
        await deleteUploadedFile(ai, uploadResult.name);

        return sanitizeResult(rawResult, platform, 'file');
    }

    throw new Error("No analysis generated from the model response.");
};

/**
 * Analyze a URL (YouTube or direct video link).
 * Downloads the video and then analyzes via analyzeVideo.
 */
export const analyzeUrl = async (
    url: string,
    platform = 'General',
    model = DEFAULT_MODEL,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
): Promise<any> => {
    const ytId = getYouTubeId(url);
    let tempFilePath: string | null = null;

    try {
        if (ytId) {
            console.log('Downloading YouTube video for deep analysis...');
            tempFilePath = await downloadYouTubeVideo(url);
            const result = await analyzeVideo(tempFilePath, 'video/mp4', platform, model);
            return result;
        }

        throw new Error('Direct video URLs are not supported in the web version. Please download the video and upload it directly, or use a YouTube link.');
    } catch (error) {
        console.error("Analysis Error:", error);
        throw error;
    } finally {
        if (tempFilePath) {
            try {
                const fs = await import('fs');
                if (fs.existsSync(tempFilePath)) {
                    fs.unlinkSync(tempFilePath);
                    console.log(`Cleaned up temp file: ${tempFilePath}`);
                }
            } catch (cleanupErr) {
                console.warn('Failed to cleanup temp file:', cleanupErr);
            }
        }
    }
};
