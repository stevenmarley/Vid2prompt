/**
 * Audio Analysis
 * Analyze audio content from a video file
 */

import { Type } from "@google/genai";
import { getAI, uploadAndWaitForProcessing, deleteUploadedFile } from './client';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyObj = Record<string, any>;

/** Schema for audio analysis output */
const AUDIO_SCHEMA = {
    type: Type.OBJECT,
    properties: {
        musicGenre: { type: Type.STRING, description: "Primary music genre (e.g., Electronic, Orchestral, Jazz, Pop, Ambient)" },
        musicMood: { type: Type.STRING, description: "Emotional mood of the music (e.g., Uplifting, Melancholic, Tense, Relaxing)" },
        tempo: { type: Type.STRING, description: "Tempo description (e.g., Fast 140 BPM, Slow 60 BPM, Medium 100 BPM)" },
        instruments: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "List of detected instruments or sounds",
        },
        sfxList: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "List of sound effects heard",
        },
        voiceCharacteristics: { type: Type.STRING, description: "Description of any voices (gender, tone, accent)" },
        dialogue: { type: Type.STRING, description: "Any detected speech or dialogue (transcription)" },
        ambientSounds: { type: Type.STRING, description: "Background/ambient sounds (e.g., rain, traffic, nature)" },
        audioPrompt: { type: Type.STRING, description: "A detailed prompt to recreate this audio using Suno or Udio AI music generators" },
    },
    required: ["musicGenre", "musicMood", "tempo", "instruments", "sfxList", "voiceCharacteristics", "dialogue", "ambientSounds", "audioPrompt"],
};

/**
 * Analyze audio content specifically from a video file.
 */
export const analyzeAudioOnly = async (
    filePath: string,
    mimeType: string,
): Promise<AnyObj> => {
    const ai = getAI();

    const uploadResult = await uploadAndWaitForProcessing(ai, filePath, mimeType);

    const prompt = `
Analyze the AUDIO content of this video in extreme detail. Focus ONLY on what you can HEAR.

Provide:
1. Music Analysis: Genre, mood, tempo (estimate BPM if possible), instruments
2. Sound Effects: List all distinct SFX you can identify
3. Voice/Dialogue: Transcribe any speech, describe voice characteristics
4. Ambient Sounds: Background environmental sounds
5. Audio Recreation Prompt: Write a detailed prompt that could be used with Suno or Udio to recreate this audio. Be very specific about style, mood, instruments, tempo, and structure.

Be thorough and specific. If there's no music, say "No music detected". If there's no dialogue, say "No dialogue detected".
`;

    const response = await ai.models.generateContent({
        model: "gemini-3-pro-preview",
        contents: {
            parts: [
                { fileData: { fileUri: uploadResult.uri, mimeType: uploadResult.mimeType } },
                { text: prompt },
            ],
        },
        config: {
            responseMimeType: "application/json",
            responseSchema: AUDIO_SCHEMA,
            maxOutputTokens: 4096,
        },
    });

    await deleteUploadedFile(ai, uploadResult.name);

    if (response.text) {
        return JSON.parse(response.text);
    }

    throw new Error("Failed to analyze audio content");
};
