/**
 * Grounded Search
 * Perform web-grounded queries via Gemini
 */

import { getAI } from './client';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyObj = Record<string, any>;

/**
 * Perform a grounded search query using Google Search integration.
 */
export const searchGrounding = async (
    query: string,
): Promise<{ text: string | undefined; chunks: AnyObj[] | undefined }> => {
    const ai = getAI();
    const response = await ai.models.generateContent({
        model: "gemini-3-pro-preview",
        contents: query,
        config: {
            tools: [{ googleSearch: {} }],
        },
    });
    return {
        text: response.text,
        chunks: (response as AnyObj).candidates?.[0]?.groundingMetadata?.groundingChunks,
    };
};
