/**
 * Image Generation
 * Generate images via Imagen or Gemini fallback, and image editing
 */

import { getAI } from './client';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyObj = Record<string, any>;

/**
 * Generate an image from prompt using Google Imagen models.
 * Falls back to Gemini with image generation capability if Imagen fails.
 */
export const generateImage = async (
    prompt: string,
    aspectRatio = '1:1',
    imageSize = 'medium',
    sourceImagePath: string | null = null,
): Promise<{ data: string; mimeType: string }> => {
    const ai = getAI();

    if (sourceImagePath) {
        // Image editing mode using Gemini with vision
        const fs = await import('fs');
        const imageData = fs.readFileSync(sourceImagePath);
        const base64Image = imageData.toString('base64');
        const mimeType = sourceImagePath.endsWith('.png') ? 'image/png' : 'image/jpeg';

        const response = await ai.models.generateContent({
            model: "gemini-2.0-flash-exp",
            contents: {
                parts: [
                    { inlineData: { data: base64Image, mimeType } },
                    { text: prompt || "Enhance this image" },
                ],
            },
            config: {
                responseModalities: ["TEXT", "IMAGE"],
            },
        });

        for (const part of (response as AnyObj).candidates?.[0]?.content?.parts || []) {
            if (part.inlineData) {
                return {
                    data: part.inlineData.data,
                    mimeType: part.inlineData.mimeType || 'image/png',
                };
            }
        }
        throw new Error("No image generated from edit.");
    } else {
        // Text-to-image generation using Imagen
        try {
            const response = await ai.models.generateImages({
                model: "imagen-3.0-generate-002",
                prompt,
                config: {
                    numberOfImages: 1,
                    aspectRatio,
                },
            });

            if ((response as AnyObj).generatedImages?.length > 0) {
                const image = (response as AnyObj).generatedImages[0];
                return {
                    data: image.image.imageBytes,
                    mimeType: 'image/png',
                };
            }
            throw new Error("No image generated.");
        } catch (imagenError) {
            // Fallback to Gemini with image generation capability
            console.log("Imagen failed, trying Gemini fallback:", (imagenError as Error).message);

            const response = await ai.models.generateContent({
                model: "gemini-2.0-flash-exp",
                contents: prompt,
                config: {
                    responseModalities: ["TEXT", "IMAGE"],
                },
            });

            for (const part of (response as AnyObj).candidates?.[0]?.content?.parts || []) {
                if (part.inlineData) {
                    return {
                        data: part.inlineData.data,
                        mimeType: part.inlineData.mimeType || 'image/png',
                    };
                }
            }
            throw new Error("No image generated from either Imagen or Gemini.");
        }
    }
};
