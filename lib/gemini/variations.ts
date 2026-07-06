/**
 * Prompt Variations Generator
 * Generates 3 style variations (cinematic, technical, creative) from an analysis
 */

import { Type } from "@google/genai";
import { getAI } from './client';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyObj = Record<string, any>;

/** Schema for variation responses */
const VARIATIONS_SCHEMA = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            style: { type: Type.STRING },
            name: { type: Type.STRING },
            prompt: { type: Type.STRING },
            description: { type: Type.STRING },
        },
        required: ["style", "name", "prompt", "description"],
    },
};

/**
 * Generate 3 prompt variations from an existing analysis.
 */
export const generatePromptVariations = async (
    analysisResult: AnyObj,
    platform = 'General',
): Promise<AnyObj[]> => {
    const ai = getAI();

    const prompt = `
Based on this video analysis, generate exactly 3 different style variations of a prompt.
Each variation should recreate the same video but with a distinct stylistic approach.

Original Analysis:
${JSON.stringify(analysisResult, null, 2)}

Target Platform: ${platform}

Generate 3 variations:
1. CINEMATIC - Dramatic, emphasizing mood, lighting, camera movement, and cinematic storytelling
2. TECHNICAL - Precise specifications, exact camera settings, frame rates, technical accuracy
3. CREATIVE - Experimental, artistic interpretation, abstract elements, unique visual flair

Return a JSON array with exactly 3 objects, each containing:
- style: "cinematic" | "technical" | "creative"
- name: A short descriptive title for this variation
- prompt: The full detailed prompt for this variation (at least 100 words)
- description: A brief explanation of what makes this variation unique (1-2 sentences)
`;

    const response = await ai.models.generateContent({
        model: "gemini-3-pro-preview",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: VARIATIONS_SCHEMA,
            maxOutputTokens: 8192,
        },
    });

    if (response.text) {
        return JSON.parse(response.text);
    }

    throw new Error("Failed to generate prompt variations");
};
