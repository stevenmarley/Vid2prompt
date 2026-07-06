/**
 * Image-to-Prompt Analysis
 * Analyzes an image to extract a detailed prompt that could recreate it
 */

import { Type } from "@google/genai";
import { getAI } from './client';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyObj = Record<string, any>;

// --- Image Dimension Detection ---

/**
 * Detect image dimensions from raw buffer data.
 * Supports JPEG, PNG, WebP, and GIF.
 */
function detectImageDimensions(
    imageData: Buffer,
    mimeType: string,
): { width: number; height: number } {
    let width = 0;
    let height = 0;

    try {
        if (mimeType === 'image/jpeg') {
            let offset = 2;
            while (offset < imageData.length) {
                if (imageData[offset] !== 0xFF) break;
                const marker = imageData[offset + 1];
                if (marker === 0xC0 || marker === 0xC2) {
                    height = imageData.readUInt16BE(offset + 5);
                    width = imageData.readUInt16BE(offset + 7);
                    break;
                }
                const len = imageData.readUInt16BE(offset + 2);
                offset += 2 + len;
            }
        } else if (mimeType === 'image/png') {
            if (imageData.length > 24) {
                width = imageData.readUInt32BE(16);
                height = imageData.readUInt32BE(20);
            }
        } else if (mimeType === 'image/webp') {
            if (
                imageData.toString('ascii', 0, 4) === 'RIFF' &&
                imageData.toString('ascii', 8, 12) === 'WEBP'
            ) {
                const chunk = imageData.toString('ascii', 12, 16);
                if (chunk === 'VP8 ' && imageData.length > 26) {
                    width = imageData.readUInt16LE(26) & 0x3FFF;
                    height = imageData.readUInt16LE(28) & 0x3FFF;
                } else if (chunk === 'VP8L' && imageData.length > 25) {
                    const bits = imageData.readUInt32LE(21);
                    width = (bits & 0x3FFF) + 1;
                    height = ((bits >> 14) & 0x3FFF) + 1;
                }
            }
        } else if (mimeType === 'image/gif') {
            if (imageData.length > 10) {
                width = imageData.readUInt16LE(6);
                height = imageData.readUInt16LE(8);
            }
        }
    } catch (e) {
        console.warn('Failed to detect image dimensions:', (e as Error).message);
    }

    return { width, height };
}

/**
 * Calculate common aspect ratio string from width/height.
 */
function calculateAspectRatio(width: number, height: number): string {
    if (width <= 0 || height <= 0) return '1:1';

    const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
    const divisor = gcd(width, height);
    const w = width / divisor;
    const h = height / divisor;

    const ratio = width / height;
    if (Math.abs(ratio - 1) < 0.05) return '1:1';
    if (Math.abs(ratio - 16 / 9) < 0.05) return '16:9';
    if (Math.abs(ratio - 9 / 16) < 0.05) return '9:16';
    if (Math.abs(ratio - 4 / 3) < 0.05) return '4:3';
    if (Math.abs(ratio - 3 / 4) < 0.05) return '3:4';
    if (Math.abs(ratio - 3 / 2) < 0.05) return '3:2';
    if (Math.abs(ratio - 2 / 3) < 0.05) return '2:3';
    if (Math.abs(ratio - 21 / 9) < 0.05) return '21:9';
    return `${w}:${h}`;
}

// --- Image Prompt Schema ---

const IMAGE_PROMPT_SCHEMA = {
    type: Type.OBJECT,
    properties: {
        // === CORE ANALYSIS (Summary Fields) ===
        subject: { type: Type.STRING, description: "Brief 1-2 sentence identification of the main subject only. Do NOT include detailed descriptions here - those go in subjectDetails." },
        style: { type: Type.STRING, description: "Art style - photorealistic, illustration, digital art, oil painting, watercolor, anime, 3D render, etc." },
        lighting: { type: Type.STRING, description: "Lighting details - direction, quality, shadows, highlights, time of day" },
        colors: { type: Type.STRING, description: "Color palette, temperature (warm/cool), contrast, saturation" },
        composition: { type: Type.STRING, description: "Camera angle, framing, depth of field, focal length, perspective" },
        environment: { type: Type.STRING, description: "Setting, background, atmosphere, weather, location type" },
        mood: { type: Type.STRING, description: "Emotional tone, feeling, ambiance" },
        technicalQuality: { type: Type.STRING, description: "Quality modifiers - resolution, detail level, render quality" },

        // === DETAILED SUBJECT BREAKDOWN ===
        subjectDetails: {
            type: Type.OBJECT,
            properties: {
                mainSubject: { type: Type.STRING, description: "Primary subject identification" },
                subjectType: { type: Type.STRING, description: "Category: portrait, landscape, still life, abstract, architecture, etc." },
                appearance: { type: Type.STRING, description: "Physical details: age, gender, build, skin tone, hair, distinctive features" },
                pose: { type: Type.STRING, description: "Body position, stance, gesture, weight distribution, limb positions" },
                expression: { type: Type.STRING, description: "Facial expression, emotion, eye direction, mouth position" },
                clothing: { type: Type.STRING, description: "Attire details: fabric, colors, style, fit, condition, era" },
                accessories: { type: Type.STRING, description: "Props, jewelry, bags, glasses, headwear, tools held" },
                action: { type: Type.STRING, description: "What the subject is doing, movement, activity" },
                scale: { type: Type.STRING, description: "Size relative to frame: macro, human scale, architectural, landscape" },
            },
            required: ["mainSubject", "subjectType"],
        },

        // === DETAILED LIGHTING ANALYSIS ===
        lightingDetails: {
            type: Type.OBJECT,
            properties: {
                lightType: { type: Type.STRING, description: "Light source: natural sunlight, studio, neon, candlelight, mixed, ambient" },
                direction: { type: Type.STRING, description: "Light direction: front, side (left/right), back, overhead, underneath, rim" },
                quality: { type: Type.STRING, description: "Hard shadows, soft diffused, dappled, dramatic chiaroscuro" },
                temperature: { type: Type.STRING, description: "Color temperature: warm (2700K tungsten), neutral, cool (6500K daylight)" },
                shadows: { type: Type.STRING, description: "Shadow characteristics: deep/soft, color, direction, filled or harsh" },
                highlights: { type: Type.STRING, description: "Specular highlights, catch lights, reflections, bloom" },
                timeOfDay: { type: Type.STRING, description: "Golden hour, blue hour, noon, twilight, night, overcast" },
                lightingSetup: { type: Type.STRING, description: "Key light, fill light, rim light, three-point, Rembrandt, butterfly" },
            },
            required: ["lightType", "direction", "quality"],
        },

        // === DETAILED COLOR ANALYSIS ===
        colorAnalysis: {
            type: Type.OBJECT,
            properties: {
                dominantColors: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Top 5 dominant colors with hex codes or descriptive names" },
                colorPalette: { type: Type.STRING, description: "Palette type: monochromatic, complementary, analogous, triadic, split-complementary" },
                colorScheme: { type: Type.STRING, description: "Overall color scheme: warm, cool, neutral, vibrant, muted, pastel, earth tones" },
                temperature: { type: Type.STRING, description: "Overall color temperature: warm orange/yellow, cool blue/green, balanced" },
                contrast: { type: Type.STRING, description: "Contrast level: high contrast, low contrast, medium, crushed blacks, lifted shadows" },
                saturation: { type: Type.STRING, description: "Saturation: vibrant/punchy, muted/desaturated, selective, faded vintage" },
                colorGrading: { type: Type.STRING, description: "Color grade style: orange-teal blockbuster, bleach bypass, vintage Kodachrome, cinematic, natural" },
                accentColors: { type: Type.STRING, description: "Pop colors that draw attention" },
            },
            required: ["dominantColors", "colorPalette", "saturation"],
        },

        // === DETAILED COMPOSITION ANALYSIS ===
        compositionDetails: {
            type: Type.OBJECT,
            properties: {
                cameraAngle: { type: Type.STRING, description: "Camera position: eye-level, low angle (hero), high angle, bird's eye, worm's eye, dutch tilt" },
                shotType: { type: Type.STRING, description: "Framing: extreme close-up, close-up, medium close-up, medium, medium wide, wide, extreme wide" },
                focalLength: { type: Type.STRING, description: "Lens: 14mm ultra-wide, 24mm wide, 35mm, 50mm normal, 85mm portrait, 135mm, 200mm+ telephoto" },
                depthOfField: { type: Type.STRING, description: "DOF: shallow f/1.4 bokeh, medium f/4, deep f/16 everything sharp, tilt-shift" },
                perspective: { type: Type.STRING, description: "Perspective distortion: one-point, two-point, three-point, forced perspective" },
                ruleOfThirds: { type: Type.STRING, description: "Subject placement on grid: centered, left third, right third, upper/lower intersections" },
                leadingLines: { type: Type.STRING, description: "Visual lines guiding eye: roads, architecture, shadows, natural elements" },
                symmetry: { type: Type.STRING, description: "Symmetry type: perfect bilateral, asymmetrical balance, radial, none/organic" },
                negativeSpace: { type: Type.STRING, description: "Empty space usage: minimal (packed), balanced, dominant for emphasis" },
                framingElements: { type: Type.STRING, description: "Natural frames: doorways, windows, arches, foliage, architecture" },
                foreground: { type: Type.STRING, description: "Elements closest to camera" },
                midground: { type: Type.STRING, description: "Main action area with primary subjects" },
                background: { type: Type.STRING, description: "Distant elements, environment context" },
            },
            required: ["cameraAngle", "shotType", "depthOfField"],
        },

        // === TEXTURES AND MATERIALS ===
        texturesAndMaterials: {
            type: Type.OBJECT,
            properties: {
                textures: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Surface qualities: rough rust, smooth chrome, worn leather, soft fabric, grainy wood" },
                materials: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Material types: brushed steel, aged oak, cracked vinyl, oxidized brass, wet glass" },
                surfaceDetails: { type: Type.STRING, description: "Micro details: fingerprints, dust, water beads, scratches, patina" },
                skinTexture: { type: Type.STRING, description: "If applicable: pores visible, smooth beauty, weathered, freckles" },
                fabricDetails: { type: Type.STRING, description: "Cloth qualities: sheer, heavy wool, silk sheen, cotton weave" },
            },
            required: ["textures", "materials"],
        },

        // === ENVIRONMENT AND ATMOSPHERE ===
        environmentDetails: {
            type: Type.OBJECT,
            properties: {
                locationType: { type: Type.STRING, description: "Indoor/outdoor, specific location type" },
                setting: { type: Type.STRING, description: "Full setting description with era and context" },
                weather: { type: Type.STRING, description: "Weather conditions: clear, overcast, foggy, rainy, snowy, stormy" },
                atmosphere: { type: Type.STRING, description: "Air quality: clear, dusty, smoky, foggy, lens flare, particles, steam" },
                season: { type: Type.STRING, description: "Seasonal indicators: spring bloom, summer heat, autumn leaves, winter cold" },
                timeContext: { type: Type.STRING, description: "Era or period: contemporary, 1980s aesthetic, vintage, futuristic, historical" },
                backgroundElements: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Notable background elements and props" },
            },
            required: ["locationType", "setting"],
        },

        // === ARTISTIC STYLE AND REFERENCES ===
        artisticStyle: {
            type: Type.OBJECT,
            properties: {
                artMedium: { type: Type.STRING, description: "Medium: photography, digital art, oil painting, watercolor, pencil, 3D render, mixed media" },
                renderStyle: { type: Type.STRING, description: "Render quality: photorealistic 8K, hyperdetailed, stylized, impressionistic, minimal" },
                artistReference: { type: Type.STRING, description: "Similar artists/photographers: Annie Leibovitz, Roger Deakins, Greg Rutkowski, Artgerm" },
                genreStyle: { type: Type.STRING, description: "Genre aesthetic: cinematic, editorial, street photography, fantasy, sci-fi, noir" },
                influences: { type: Type.STRING, description: "Visual influences: film, anime, comics, fine art, vintage photography" },
            },
            required: ["artMedium", "renderStyle"],
        },

        // === TECHNICAL IMAGE QUALITY ===
        technicalDetails: {
            type: Type.OBJECT,
            properties: {
                resolution: { type: Type.STRING, description: "Apparent resolution: 4K crisp, HD, intentionally lo-fi, film grain" },
                focusQuality: { type: Type.STRING, description: "Focus: tack sharp, dreamy soft, selective focus, motion blur" },
                noiseGrain: { type: Type.STRING, description: "Noise: clean digital, subtle film grain, heavy grain, ISO noise" },
                lensEffects: { type: Type.STRING, description: "Lens characteristics: aberration, vignette, distortion, flare, anamorphic" },
                postProcessing: { type: Type.STRING, description: "Evident editing: HDR, tone mapping, heavy retouching, raw/natural" },
            },
            required: ["resolution", "focusQuality"],
        },

        // === PLATFORM-SPECIFIC PROMPTS ===
        platformPrompts: {
            type: Type.OBJECT,
            properties: {
                midjourney: { type: Type.STRING, description: "UNIQUE Midjourney prompt with --ar, --v 6.1, --style raw, --s, ::weights. Comma-separated descriptors." },
                dallE: { type: Type.STRING, description: "UNIQUE DALL-E 3 prompt as flowing natural language narrative." },
                stableDiffusion: { type: Type.STRING, description: "UNIQUE SD prompt with weighted tag format: (subject:1.3), quality tags like masterpiece, best quality, 8k." },
                flux: { type: Type.STRING, description: "Prompt optimized for Flux model. Use natural descriptive language with technical photography/art terms. Flux excels with concise, well-structured prompts. Include style, subject, lighting, and composition details." },
                gptImage: { type: Type.STRING, description: "Prompt optimized for GPT Image (ChatGPT/OpenAI image generation). Use clear, descriptive natural language. Be specific about style, mood, composition. GPT Image works best with detailed but conversational descriptions." },
                nanaBananaPro: { type: Type.STRING, description: "Prompt optimized for Nano Banana Pro model. Use descriptive natural language with emphasis on visual quality keywords. Include style references, lighting details, and composition. Format similar to Flux but with additional quality boosters." },
                leonardo: { type: Type.STRING, description: "Prompt for Leonardo AI with style emphasis" },
            },
            required: ["midjourney", "dallE", "stableDiffusion", "flux", "gptImage", "nanaBananaPro"],
        },

        // === SUGGESTED GENERATION PARAMETERS ===
        suggestedParameters: {
            type: Type.OBJECT,
            properties: {
                aspectRatio: { type: Type.STRING, description: "Recommended aspect ratio: 1:1, 4:3, 3:2, 16:9, 9:16, 2:3" },
                orientation: { type: Type.STRING, description: "Portrait, landscape, or square" },
                stylize: { type: Type.STRING, description: "Midjourney stylize value suggestion: 0-1000" },
                chaos: { type: Type.STRING, description: "Midjourney chaos suggestion: 0-100" },
                cfgScale: { type: Type.STRING, description: "CFG/guidance scale for SD: 5-15 typical" },
                steps: { type: Type.STRING, description: "Suggested inference steps: 20-50" },
                sampler: { type: Type.STRING, description: "Recommended sampler: DPM++ 2M Karras, Euler a, DDIM" },
            },
            required: ["aspectRatio", "orientation"],
        },

        // === STANDARD PROMPTS ===
        fullPrompt: { type: Type.STRING, description: "Complete detailed prompt combining ALL elements, 200-400 words, ready for Midjourney/DALL-E" },
        shortPrompt: { type: Type.STRING, description: "Concise prompt capturing essence, 40-60 words" },
        negativePrompt: { type: Type.STRING, description: "Comprehensive negative prompt for things to avoid in generation" },

        // === TAGS AND KEYWORDS ===
        tags: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Searchable tags/keywords for the image" },
    },
    required: [
        "subject", "style", "lighting", "colors", "composition", "environment", "mood", "technicalQuality",
        "subjectDetails", "lightingDetails", "colorAnalysis", "compositionDetails",
        "texturesAndMaterials", "environmentDetails", "artisticStyle", "technicalDetails",
        "platformPrompts", "suggestedParameters", "fullPrompt", "shortPrompt", "negativePrompt", "tags",
    ],
};

// --- Response Cleaning ---

/**
 * Clean N/A, None, null values recursively from image analysis response.
 * Also strips `suggestedParameters` from the output.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function cleanImageResponse(obj: any): any {
    if (obj === null || obj === undefined) return undefined;

    if (Array.isArray(obj)) {
        const cleaned = obj.map((item) => cleanImageResponse(item)).filter((item) => item !== undefined);
        return cleaned.length > 0 ? cleaned : undefined;
    }

    if (typeof obj === 'object') {
        const cleaned: AnyObj = {};
        for (const [key, value] of Object.entries(obj)) {
            if (key === 'suggestedParameters') continue;
            const cleanedValue = cleanImageResponse(value);
            if (cleanedValue !== undefined) {
                cleaned[key] = cleanedValue;
            }
        }
        return Object.keys(cleaned).length > 0 ? cleaned : undefined;
    }

    if (typeof obj === 'string') {
        const trimmed = obj.trim().toLowerCase();
        if (trimmed === '' || trimmed === 'n/a' || trimmed === 'none' ||
            trimmed === 'unknown' || trimmed === 'not specified' || trimmed === 'not analyzed') {
            return undefined;
        }
    }

    return obj;
}

// --- Main Function ---

/**
 * Analyze an image to extract a detailed prompt that could recreate it.
 * Enhanced with comprehensive schema for deep image analysis.
 */
export const analyzeImageForPrompt = async (
    filePath: string,
    mimeType: string,
    model = 'gemini-2.0-flash-exp',
): Promise<AnyObj> => {
    const ai = getAI();

    const fs = await import('fs');
    const imageData = fs.readFileSync(filePath);
    const base64Image = imageData.toString('base64');

    // Detect dimensions
    const { width: imageWidth, height: imageHeight } = detectImageDimensions(imageData, mimeType);
    const detectedAspectRatio = calculateAspectRatio(imageWidth, imageHeight);

    if (imageWidth > 0 && imageHeight > 0) {
        console.log(`Image dimensions detected: ${imageWidth}x${imageHeight}, aspect ratio: ${detectedAspectRatio}`);
    }

    const prompt = `
You are an elite AI prompt engineer and visual analyst. Analyze this image with EXTREME DETAIL to extract a comprehensive prompt that could perfectly recreate it using AI image generation.

IMPORTANT: This image has dimensions ${imageWidth}x${imageHeight} with aspect ratio ${detectedAspectRatio}. Make sure to use this EXACT aspect ratio in your analysis.

=============================================================================
COMPREHENSIVE IMAGE ANALYSIS - COMPLETE ALL SECTIONS
=============================================================================

1. SUBJECT ANALYSIS
   - Identify the PRIMARY subject(s) with specific details
   - For PEOPLE: age, gender, ethnicity, build, skin tone, hair (color/style/length), distinctive features
   - For OBJECTS: exact type, brand if identifiable, condition, notable features
   - Describe POSE: body position, stance, gesture, weight distribution, limb positions
   - Describe EXPRESSION: facial emotion, eye direction, mouth position, brow state
   - Detail CLOTHING: fabrics, colors, style era, fit, condition, layering
   - List ACCESSORIES: props held, jewelry, bags, glasses, headwear, tools
   - Note any ACTION: what is happening, movement, activity

2. ARTISTIC STYLE IDENTIFICATION
   - Determine the MEDIUM: photorealistic photography, digital painting, oil painting, watercolor, pencil sketch, 3D render, anime/manga, vector art, mixed media
   - Identify RENDER STYLE: hyperrealistic, stylized, impressionistic, minimal, abstract
   - Note any ARTIST INFLUENCES: photographers (Annie Leibovitz, Peter Lindbergh), digital artists (Greg Rutkowski, Artgerm), painters
   - Define GENRE: portrait, landscape, still life, fashion, editorial, fantasy, sci-fi, horror, romantic

3. LIGHTING DEEP ANALYSIS
   - Light SOURCE TYPE: natural sunlight, studio softbox, neon signs, candlelight, mixed lighting, fire, moonlight
   - Light DIRECTION: front/flat, side (Rembrandt, loop, split), back/rim, overhead (butterfly), underneath, multiple sources
   - Light QUALITY: hard direct (harsh shadows), soft diffused, dappled through leaves, dramatic chiaroscuro
   - Color TEMPERATURE: warm tungsten (2700K), cool daylight (6500K), golden hour, blue hour, neutral
   - SHADOWS: deep black, soft gradient, colored shadows, fill light present or absent
   - HIGHLIGHTS: specular shine, catch lights in eyes, rim lighting glow, blown out areas

4. COLOR PALETTE ANALYSIS
   - List TOP 5 DOMINANT COLORS with descriptive names or hex codes
   - Identify PALETTE TYPE: monochromatic, complementary, analogous, triadic, split-complementary
   - Note TEMPERATURE: overall warm, cool, or balanced
   - Assess CONTRAST: high contrast/dramatic, low contrast/flat, medium
   - Measure SATURATION: vibrant/punchy, muted/desaturated, selective saturation, faded vintage
   - Identify COLOR GRADING: orange-teal cinematic, bleach bypass, vintage film, natural, noir

5. COMPOSITION BREAKDOWN
   - CAMERA ANGLE: eye-level, low angle (heroic), high angle, bird's eye, worm's eye, dutch tilt
   - SHOT TYPE: extreme close-up (eyes only), close-up (face), medium close-up, medium, full body, wide establishing
   - FOCAL LENGTH impression: ultra-wide 14mm distortion, wide 24mm, normal 50mm, portrait 85mm, telephoto compression 200mm+
   - DEPTH OF FIELD: shallow f/1.4 creamy bokeh, medium f/4, deep f/16 everything sharp, tilt-shift effect
   - RULE OF THIRDS: subject placement on grid intersections
   - LEADING LINES: roads, architecture, shadows, natural elements guiding the eye
   - SYMMETRY: perfect bilateral, asymmetrical balance, radial symmetry, organic chaos
   - LAYERS: describe foreground, midground, background distinctly

6. TEXTURES AND MATERIALS
   - List all visible TEXTURES: smooth, rough, bumpy, grainy, silky, matte, glossy
   - Identify MATERIALS: metal (brushed/polished), wood (grain type), fabric (weave), skin (pores), glass, stone
   - Note SURFACE DETAILS: dust, fingerprints, water droplets, scratches, patina, wear marks

7. ENVIRONMENT AND ATMOSPHERE
   - LOCATION: indoor/outdoor, specific type (studio, street, forest, bedroom, rooftop)
   - WEATHER: clear, cloudy, foggy, rain, snow, storm clouds
   - ATMOSPHERE: clear air, dusty particles, fog/mist, smoke, lens flares, bokeh orbs
   - TIME/ERA: contemporary, specific decade aesthetic, historical period, futuristic
   - BACKGROUND ELEMENTS: list all notable objects, architecture, nature

8. MOOD AND EMOTION
   - Overall EMOTIONAL TONE: joyful, melancholic, tense, serene, mysterious, romantic, dramatic
   - NARRATIVE: what story does this image tell?
   - VIEWER RESPONSE: what feeling should this evoke?

9. TECHNICAL QUALITY
   - RESOLUTION feel: crisp 4K detail, HD clarity, soft focus, intentionally lo-fi
   - FOCUS: tack sharp, dreamy soft focus, selective focus blur, motion blur
   - NOISE/GRAIN: clean digital, subtle film grain, heavy grain, digital noise
   - POST-PROCESSING: HDR tone mapping, heavy retouching, natural/raw look

10. PLATFORM-SPECIFIC PROMPTS (CRITICAL: EACH MUST BE COMPLETELY DIFFERENT)
     Generate UNIQUE, DISTINCT prompts for each platform. DO NOT copy the same text:
          - MIDJOURNEY: Use Midjourney syntax only! Format: descriptors separated by commas, end with parameters like --ar 16:9 --v 6.1 --style raw --s 250. Use ::2 weights for emphasis.
      - DALL-E 3: Write as a rich narrative paragraph. No technical parameters. Focus on artistic description.
      - STABLE DIFFUSION: Use weighted tag format ONLY. Example: "(portrait of woman:1.3), (red flowing hair:1.2), ((photorealistic:1.4)), masterpiece, best quality, 8k uhd".
      - FLUX: Use concise, well-structured natural language with technical photography/art terms. Flux prefers clean descriptive prompts without special syntax. Include style, subject details, lighting, composition, and mood.
      - GPT IMAGE: Write as a detailed but conversational description for OpenAI/ChatGPT image generation. Use clear natural language, be specific about style, mood, composition, colors, and lighting. No special syntax needed.
      - NANO BANANA PRO: Use descriptive natural language with quality boosters. Include detailed subject description, style references, lighting setup, composition details, and quality keywords like "ultra detailed", "high resolution", "professional quality".
      - LEONARDO: Style-focused with model compatibility

11. GENERATION PARAMETERS
    Suggest optimal settings: aspect ratio, stylize/guidance values, recommended samplers.

=============================================================================
OUTPUT REQUIREMENTS
=============================================================================

The fullPrompt should be 200-400 words, flowing naturally, combining ALL analyzed elements into a cohesive prompt ready to paste into Midjourney or DALL-E.

The shortPrompt should be 40-60 words capturing the absolute essence.

The negativePrompt should comprehensively list things to AVOID: bad anatomy, blurry, watermark, text, deformed, low quality, jpeg artifacts, etc.

Provide 10-20 relevant tags for categorization.

BE EXTREMELY DETAILED AND SPECIFIC. Generic descriptions are not acceptable.
`;

    const response = await ai.models.generateContent({
        model,
        contents: {
            parts: [
                { inlineData: { data: base64Image, mimeType } },
                { text: prompt },
            ],
        },
        config: {
            responseMimeType: "application/json",
            responseSchema: IMAGE_PROMPT_SCHEMA,
            maxOutputTokens: 16384,
            temperature: 0.3,
        },
    });

    if (response.text) {
        let jsonText = response.text;
        let result: AnyObj;

        try {
            result = JSON.parse(jsonText);
        } catch (parseError) {
            console.warn('JSON parse error, attempting to fix:', (parseError as Error).message);

            try {
                // Fix unescaped control characters inside string values
                let fixed = '';
                let inString = false;
                let escaped = false;

                for (let i = 0; i < jsonText.length; i++) {
                    const char = jsonText[i];

                    if (escaped) {
                        fixed += char;
                        escaped = false;
                        continue;
                    }

                    if (char === '\\' && inString) {
                        fixed += char;
                        escaped = true;
                        continue;
                    }

                    if (char === '"') {
                        inString = !inString;
                        fixed += char;
                        continue;
                    }

                    if (inString) {
                        const code = char.charCodeAt(0);
                        if (code < 32 || code === 127) {
                            if (char === '\n') fixed += '\\n';
                            else if (char === '\r') fixed += '\\r';
                            else if (char === '\t') fixed += '\\t';
                            else fixed += '';
                            continue;
                        }
                    }

                    fixed += char;
                }

                result = JSON.parse(fixed);
                console.log('JSON parsing succeeded after fix');
            } catch (secondError) {
                console.error('JSON parse still failed:', (secondError as Error).message);
                result = {
                    subject: 'Image analysis failed due to response parsing error',
                    style: 'Unknown',
                    lighting: 'Unknown',
                    colors: 'Unknown',
                    composition: 'Unknown',
                    environment: 'Unknown',
                    mood: 'Unknown',
                    technicalQuality: 'Unknown',
                    fullPrompt: 'Image analysis response was malformed. Please try again.',
                    shortPrompt: 'Analysis failed',
                    negativePrompt: '',
                    tags: [],
                };
            }
        }

        // Apply detected aspect ratio (override AI's guess with actual measurement)
        if (result.suggestedParameters) {
            result.suggestedParameters.aspectRatio = detectedAspectRatio;
        }

        // Clean and add aspect ratio at top level
        const cleanedResult = cleanImageResponse(result);
        cleanedResult.aspectRatio = detectedAspectRatio;

        return cleanedResult;
    }

    throw new Error("Failed to analyze image for prompt extraction");
};
