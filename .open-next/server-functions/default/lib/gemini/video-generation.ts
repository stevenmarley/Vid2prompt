/**
 * Video Generation
 * Generate videos from prompts or images using Veo API
 */

import { getAI } from './client';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyObj = Record<string, any>;

/**
 * Generate a video from prompt using Veo API.
 * Supports text-to-video and image-to-video.
 */
export const generateVideo = async (
    prompt: string,
    aspectRatio = '16:9',
    sourceImagePath: string | null = null,
): Promise<string> => {
    const ai = getAI();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let operation: any;

    const model = "veo-2.0-generate";
    const validAspectRatio = aspectRatio === "9:16" ? "9:16" : "16:9";

    if (sourceImagePath) {
        // Image-to-video generation
        const fs = await import('fs');
        const imageData = fs.readFileSync(sourceImagePath);
        const base64Image = imageData.toString('base64');
        const mimeType = sourceImagePath.endsWith('.png') ? 'image/png' : 'image/jpeg';

        operation = await ai.models.generateVideos({
            model,
            prompt,
            image: {
                imageBytes: base64Image,
                mimeType,
            },
            config: {
                numberOfVideos: 1,
                resolution: '720p',
                aspectRatio: validAspectRatio,
            },
        });
    } else {
        // Text-to-video generation
        operation = await ai.models.generateVideos({
            model,
            prompt,
            config: {
                numberOfVideos: 1,
                resolution: '720p',
                aspectRatio: validAspectRatio,
            },
        });
    }

    // Poll for completion
    while (!operation.done) {
        await new Promise((resolve) => setTimeout(resolve, 5000));
        operation = await ai.operations.getVideosOperation({ operation });
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) throw new Error("Video generation failed to return a URI");

    // Fetch the video and return base64
    const response = await fetch(`${downloadLink}&key=${process.env.GEMINI_API_KEY}`);
    if (!response.ok) throw new Error("Failed to download generated video");

    const buffer = await response.arrayBuffer();
    const base64 = Buffer.from(buffer).toString('base64');
    return `data:video/mp4;base64,${base64}`;
};
