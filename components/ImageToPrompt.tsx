'use client';

import React, { useState, useRef, useCallback } from 'react';

interface ImageToPromptProps {
    darkMode?: boolean;
}

// Gemini model options for image analysis
const GEMINI_MODELS = [
    { id: 'gemini-3.1-pro-preview', name: 'Gemini 3.1 Pro', description: 'Most capable & intelligent', badge: 'NEWEST' },
    { id: 'gemini-3.1-flash-preview', name: 'Gemini 3.1 Flash', description: 'Fastest next-gen model', badge: 'NEWEST' },
    { id: 'gemini-3-pro-preview', name: 'Gemini 3 Pro', description: 'Powerful pro model', badge: 'NEW' },
    { id: 'gemini-3-flash-preview', name: 'Gemini 3 Flash', description: 'Fast & capable', badge: 'NEW' },
    { id: 'gemini-2.0-flash-exp', name: 'Gemini 2.0 Flash Exp', description: 'Experimental flash', badge: 'DEFAULT' },
    { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash', description: 'Fast & cost-effective', badge: 'FAST' },
] as const;

interface SubjectDetails {
    mainSubject?: string;
    subjectType?: string;
    appearance?: string;
    pose?: string;
    expression?: string;
    clothing?: string;
    accessories?: string;
    action?: string;
    scale?: string;
}

interface LightingDetails {
    lightType?: string;
    direction?: string;
    quality?: string;
    temperature?: string;
    shadows?: string;
    highlights?: string;
    timeOfDay?: string;
    lightingSetup?: string;
}

interface ColorAnalysis {
    dominantColors?: string[];
    colorPalette?: string;
    colorScheme?: string;
    temperature?: string;
    contrast?: string;
    saturation?: string;
    colorGrading?: string;
    accentColors?: string;
}

interface CompositionDetails {
    cameraAngle?: string;
    shotType?: string;
    focalLength?: string;
    depthOfField?: string;
    perspective?: string;
    ruleOfThirds?: string;
    leadingLines?: string;
    symmetry?: string;
    negativeSpace?: string;
    framingElements?: string;
    foreground?: string;
    midground?: string;
    background?: string;
}

interface TexturesAndMaterials {
    textures?: string[];
    materials?: string[];
    surfaceDetails?: string;
    skinTexture?: string;
    fabricDetails?: string;
}

interface EnvironmentDetails {
    locationType?: string;
    setting?: string;
    weather?: string;
    atmosphere?: string;
    season?: string;
    timeContext?: string;
    backgroundElements?: string[];
}

interface ArtisticStyle {
    artMedium?: string;
    renderStyle?: string;
    artistReference?: string;
    genreStyle?: string;
    influences?: string;
}

interface TechnicalDetails {
    resolution?: string;
    focusQuality?: string;
    noiseGrain?: string;
    lensEffects?: string;
    postProcessing?: string;
}

interface PlatformPrompts {
    midjourney?: string;
    dallE?: string;
    stableDiffusion?: string;
    flux?: string;
    leonardo?: string;
}

interface SuggestedParameters {
    aspectRatio?: string;
    orientation?: string;
    stylize?: string;
    chaos?: string;
    cfgScale?: string;
    steps?: string;
    sampler?: string;
}

interface AnalysisResult {
    // Core fields
    subject: string;
    style: string;
    lighting: string;
    colors: string;
    composition: string;
    environment: string;
    mood: string;
    technicalQuality: string;
    aspectRatio?: string; // Detected aspect ratio from actual image dimensions
    // Detailed breakdowns
    subjectDetails?: SubjectDetails;
    lightingDetails?: LightingDetails;
    colorAnalysis?: ColorAnalysis;
    compositionDetails?: CompositionDetails;
    texturesAndMaterials?: TexturesAndMaterials;
    environmentDetails?: EnvironmentDetails;
    artisticStyle?: ArtisticStyle;
    technicalDetails?: TechnicalDetails;
    platformPrompts?: PlatformPrompts;
    suggestedParameters?: SuggestedParameters;
    // Prompts
    fullPrompt: string;
    shortPrompt: string;
    negativePrompt: string;
    tags?: string[];
}



// Helper: check if a value is empty/N/A
const isEmptyValue = (value: unknown): boolean => {
    if (value === null || value === undefined) return true;
    if (typeof value === 'string') {
        const trimmed = value.trim().toLowerCase();
        return trimmed === '' || trimmed === 'n/a' || trimmed === 'none' || trimmed === 'unknown' || trimmed === 'not specified';
    }
    if (Array.isArray(value)) return value.length === 0;
    return false;
};

// Helper: recursively clean object by removing empty values and specific keys
// Also renames fullPrompt to prompt and reorders for JSON output
const cleanJsonOutput = (obj: unknown, isRoot = true): unknown => {
    if (obj === null || obj === undefined) return undefined;

    if (Array.isArray(obj)) {
        const cleaned = obj.map(item => cleanJsonOutput(item, false)).filter(item => item !== undefined);
        return cleaned.length > 0 ? cleaned : undefined;
    }

    if (typeof obj === 'object') {
        const inputObj = obj as Record<string, unknown>;
        const cleaned: Record<string, unknown> = {};

        // If this is the root object, reorder with prompt at top
        if (isRoot && inputObj.fullPrompt) {
            // First add the prompt (renamed from fullPrompt)
            const promptValue = cleanJsonOutput(inputObj.fullPrompt, false);
            if (promptValue !== undefined && !isEmptyValue(promptValue)) {
                cleaned['prompt'] = promptValue;
            }
        }

        for (const [key, value] of Object.entries(inputObj)) {
            // Skip platformPrompts, suggestedParameters, shortPrompt, and fullPrompt (already handled as prompt)
            if (key === 'platformPrompts' || key === 'suggestedParameters' ||
                key === 'shortPrompt' || (isRoot && key === 'fullPrompt')) continue;

            const cleanedValue = cleanJsonOutput(value, false);
            if (cleanedValue !== undefined && !isEmptyValue(cleanedValue)) {
                cleaned[key] = cleanedValue;
            }
        }
        return Object.keys(cleaned).length > 0 ? cleaned : undefined;
    }

    if (typeof obj === 'string' && isEmptyValue(obj)) return undefined;

    return obj;
};

// Collapsible Section Component
const CollapsibleSection: React.FC<{
    title: string;
    children: React.ReactNode;
    darkMode: boolean;
    defaultOpen?: boolean;
}> = ({ title, children, darkMode, defaultOpen = false }) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    return (
        <div className={`rounded-xl border ${darkMode ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-200'} overflow-hidden`}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`w-full px-4 py-3 flex items-center justify-between text-left transition-colors ${darkMode ? 'hover:bg-gray-700/50' : 'hover:bg-gray-50'}`}
            >
                <span className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{title}</span>
                <svg
                    className={`w-5 h-5 transition-transform ${isOpen ? 'rotate-180' : ''} ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>
            {isOpen && (
                <div className={`px-4 pb-4 pt-2 border-t ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                    {children}
                </div>
            )}
        </div>
    );
};

// Detail Item Component - skips N/A, None, unknown values
const DetailItem: React.FC<{
    label: string;
    value?: string | string[];
    darkMode: boolean;
}> = ({ label, value, darkMode }) => {
    // Filter out empty, N/A, None values
    if (!value || isEmptyValue(value)) return null;
    if (Array.isArray(value) && value.length === 0) return null;

    return (
        <div className="mb-3">
            <div className={`text-xs font-semibold mb-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                {label}
            </div>
            <div className={`text-sm ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
                {Array.isArray(value) ? value.join(', ') : value}
            </div>
        </div>
    );
};

export const ImageToPrompt: React.FC<ImageToPromptProps> = ({ darkMode = true }) => {
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [copiedField, setCopiedField] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [activePromptTab, setActivePromptTab] = useState<'full' | 'short' | 'midjourney' | 'dalle' | 'sd' | 'negative'>('full');
    const [selectedModel, setSelectedModel] = useState<string>('gemini-3.1-flash-preview');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImageSelect = useCallback((file: File) => {
        const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
        if (!validTypes.includes(file.type)) {
            setError('Please upload a valid image file (JPEG, PNG, GIF, or WebP).');
            return;
        }

        if (file.size > 20 * 1024 * 1024) {
            setError('Image size must be less than 20MB.');
            return;
        }

        setSelectedImage(file);
        setError(null);
        setAnalysisResult(null);

        const reader = new FileReader();
        reader.onload = (e) => {
            setImagePreview(e.target?.result as string);
        };
        reader.readAsDataURL(file);
    }, []);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            handleImageSelect(file);
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) {
            handleImageSelect(file);
        }
    };

    const handleAnalyze = async () => {
        if (!selectedImage) {
            setError('Please select an image first.');
            return;
        }

        setIsAnalyzing(true);
        setError(null);

        try {
            const formData = new FormData();
            formData.append('image', selectedImage);
            formData.append('model', selectedModel);

            const response = await fetch(`/api/analyze-image-prompt`, {
                method: 'POST',
                body: formData
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || 'Analysis failed');
            }

            setAnalysisResult(result.data);
        } catch (err: any) {
            setError(err.message || 'Failed to analyze image');
        } finally {
            setIsAnalyzing(false);
        }
    };

    const copyToClipboard = async (text: string, field: string) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopiedField(field);
            setTimeout(() => setCopiedField(null), 2000);
        } catch (err) {
            console.error('Failed to copy:', err);
        }
    };

    const handleClear = () => {
        setSelectedImage(null);
        setImagePreview(null);
        setAnalysisResult(null);
        setError(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const getActivePromptContent = (): string => {
        if (!analysisResult) return '';
        switch (activePromptTab) {
            case 'full': return analysisResult.fullPrompt || '';
            case 'midjourney': return analysisResult.platformPrompts?.midjourney || analysisResult.fullPrompt || '';
            case 'dalle': return analysisResult.platformPrompts?.dallE || analysisResult.fullPrompt || '';
            case 'sd': return analysisResult.platformPrompts?.stableDiffusion || analysisResult.fullPrompt || '';
            case 'negative': return analysisResult.negativePrompt || '';
            default: return '';
        }
    };

    const promptTabs = [
        { id: 'full', label: 'Full Prompt' },
        { id: 'midjourney', label: 'Midjourney' },
        { id: 'dalle', label: 'DALL-E' },
        { id: 'sd', label: 'Stable Diffusion' },
        { id: 'negative', label: 'Negative' },
    ];

    // Helper to generate Quick Summary text for copying
    const getQuickSummaryText = (): string => {
        if (!analysisResult) return '';
        const parts = [
            `Style: ${analysisResult.style || 'N/A'}`,
            `Mood: ${analysisResult.mood || 'N/A'}`,
            `Aspect Ratio: ${analysisResult.aspectRatio || 'N/A'}`,
            `Quality: ${analysisResult.technicalQuality || 'N/A'}`
        ];
        return parts.join('\n');
    };

    // Helper to generate Tags text for copying
    const getTagsText = (): string => {
        if (!analysisResult?.tags) return '';
        return analysisResult.tags.join(', ');
    };

    // Helper to generate Detailed Analysis text for copying
    const getDetailedAnalysisText = (): string => {
        if (!analysisResult) return '';
        const sections: string[] = [];

        if (analysisResult.subjectDetails) {
            const s = analysisResult.subjectDetails;
            const items = [
                s.mainSubject && `Main Subject: ${s.mainSubject}`,
                s.subjectType && `Subject Type: ${s.subjectType}`,
                s.appearance && `Appearance: ${s.appearance}`,
                s.pose && `Pose: ${s.pose}`,
                s.expression && `Expression: ${s.expression}`,
                s.clothing && `Clothing: ${s.clothing}`,
                s.accessories && `Accessories: ${s.accessories}`,
                s.action && `Action: ${s.action}`,
                s.scale && `Scale: ${s.scale}`
            ].filter(Boolean);
            if (items.length) sections.push('## Subject & Character\n' + items.join('\n'));
        }

        if (analysisResult.lightingDetails) {
            const l = analysisResult.lightingDetails;
            const items = [
                l.lightType && `Light Type: ${l.lightType}`,
                l.direction && `Direction: ${l.direction}`,
                l.quality && `Quality: ${l.quality}`,
                l.temperature && `Temperature: ${l.temperature}`,
                l.shadows && `Shadows: ${l.shadows}`,
                l.highlights && `Highlights: ${l.highlights}`,
                l.timeOfDay && `Time of Day: ${l.timeOfDay}`,
                l.lightingSetup && `Lighting Setup: ${l.lightingSetup}`
            ].filter(Boolean);
            if (items.length) sections.push('## Lighting Analysis\n' + items.join('\n'));
        }

        if (analysisResult.colorAnalysis) {
            const c = analysisResult.colorAnalysis;
            const items = [
                c.dominantColors?.length && `Dominant Colors: ${c.dominantColors.join(', ')}`,
                c.colorPalette && `Color Palette: ${c.colorPalette}`,
                c.colorScheme && `Color Scheme: ${c.colorScheme}`,
                c.temperature && `Temperature: ${c.temperature}`,
                c.contrast && `Contrast: ${c.contrast}`,
                c.saturation && `Saturation: ${c.saturation}`,
                c.colorGrading && `Color Grading: ${c.colorGrading}`,
                c.accentColors && `Accent Colors: ${c.accentColors}`
            ].filter(Boolean);
            if (items.length) sections.push('## Color Palette\n' + items.join('\n'));
        }

        if (analysisResult.compositionDetails) {
            const comp = analysisResult.compositionDetails;
            const items = [
                comp.cameraAngle && `Camera Angle: ${comp.cameraAngle}`,
                comp.shotType && `Shot Type: ${comp.shotType}`,
                comp.focalLength && `Focal Length: ${comp.focalLength}`,
                comp.depthOfField && `Depth of Field: ${comp.depthOfField}`,
                comp.perspective && `Perspective: ${comp.perspective}`,
                comp.ruleOfThirds && `Rule of Thirds: ${comp.ruleOfThirds}`,
                comp.leadingLines && `Leading Lines: ${comp.leadingLines}`,
                comp.symmetry && `Symmetry: ${comp.symmetry}`,
                comp.negativeSpace && `Negative Space: ${comp.negativeSpace}`,
                comp.framingElements && `Framing Elements: ${comp.framingElements}`,
                comp.foreground && `Foreground: ${comp.foreground}`,
                comp.midground && `Midground: ${comp.midground}`,
                comp.background && `Background: ${comp.background}`
            ].filter(Boolean);
            if (items.length) sections.push('## Composition & Camera\n' + items.join('\n'));
        }

        if (analysisResult.environmentDetails) {
            const e = analysisResult.environmentDetails;
            const items = [
                e.locationType && `Location Type: ${e.locationType}`,
                e.setting && `Setting: ${e.setting}`,
                e.weather && `Weather: ${e.weather}`,
                e.atmosphere && `Atmosphere: ${e.atmosphere}`,
                e.season && `Season: ${e.season}`,
                e.timeContext && `Time Context: ${e.timeContext}`,
                e.backgroundElements?.length && `Background Elements: ${e.backgroundElements.join(', ')}`
            ].filter(Boolean);
            if (items.length) sections.push('## Environment & Setting\n' + items.join('\n'));
        }

        if (analysisResult.artisticStyle) {
            const a = analysisResult.artisticStyle;
            const items = [
                a.artMedium && `Art Medium: ${a.artMedium}`,
                a.renderStyle && `Render Style: ${a.renderStyle}`,
                a.artistReference && `Artist Reference: ${a.artistReference}`,
                a.genreStyle && `Genre Style: ${a.genreStyle}`,
                a.influences && `Influences: ${a.influences}`
            ].filter(Boolean);
            if (items.length) sections.push('## Artistic Style\n' + items.join('\n'));
        }

        if (analysisResult.technicalDetails) {
            const t = analysisResult.technicalDetails;
            const items = [
                t.resolution && `Resolution: ${t.resolution}`,
                t.focusQuality && `Focus Quality: ${t.focusQuality}`,
                t.noiseGrain && `Noise/Grain: ${t.noiseGrain}`,
                t.lensEffects && `Lens Effects: ${t.lensEffects}`,
                t.postProcessing && `Post Processing: ${t.postProcessing}`
            ].filter(Boolean);
            if (items.length) sections.push('## Technical Quality\n' + items.join('\n'));
        }

        return sections.join('\n\n');
    };

    return (
        <div className="max-w-5xl mx-auto px-4 py-8">
            {/* Header */}
            <div className="text-center mb-8">
                <div className={`inline-flex items-center gap-3 mb-4 px-4 py-2 rounded-full ${darkMode ? 'bg-violet-500/10' : 'bg-violet-50'}`}>
                    <svg className="w-5 h-5 text-violet-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className="text-violet-600 dark:text-violet-400 font-semibold text-sm">Image To Prompt</span>
                </div>
                <h1 className={`text-3xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                    AI Image Prompt Extractor
                </h1>
                <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    Upload an image and extract detailed prompts for Midjourney, DALL-E, Stable Diffusion, and more
                </p>
            </div>

            {/* Main Card */}
            <div className={`rounded-2xl border ${darkMode ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-200'} p-6 shadow-lg`}>

                {/* Upload Area */}
                <div className="mb-6">
                    <label className={`block text-sm font-semibold mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        Reference Image
                    </label>

                    <div
                        onClick={() => fileInputRef.current?.click()}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        className={`relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${isDragging
                            ? (darkMode ? 'border-violet-500 bg-violet-500/10' : 'border-violet-500 bg-violet-50')
                            : imagePreview
                                ? (darkMode ? 'border-gray-600 bg-gray-900/50' : 'border-gray-300 bg-gray-50')
                                : (darkMode ? 'border-gray-600 hover:border-violet-500 hover:bg-violet-500/5' : 'border-gray-300 hover:border-violet-500 hover:bg-violet-50')
                            }`}
                    >
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/jpeg,image/png,image/gif,image/webp"
                            onChange={handleFileChange}
                            className="hidden"
                        />

                        {imagePreview ? (
                            <div className="relative">
                                <img
                                    src={imagePreview}
                                    alt="Selected image"
                                    className="max-h-64 mx-auto rounded-lg shadow-lg"
                                />
                                <button
                                    onClick={(e) => { e.stopPropagation(); handleClear(); }}
                                    className={`absolute top-2 right-2 p-2 rounded-full transition-colors ${darkMode ? 'bg-gray-800 hover:bg-gray-700 text-gray-300' : 'bg-white hover:bg-gray-100 text-gray-600'
                                        } shadow-lg`}
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                                <p className={`mt-4 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                    {selectedImage?.name} • Click or drop to replace
                                </p>
                            </div>
                        ) : (
                            <>
                                <svg className={`w-12 h-12 mx-auto mb-4 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                <p className={`text-lg font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                    Drop your image here
                                </p>
                                <p className={`text-sm ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                                    or click to browse • JPEG, PNG, GIF, WebP up to 20MB
                                </p>
                            </>
                        )}
                    </div>
                </div>

                {/* AI Model Selector */}
                <div className="mb-6">
                    <div className={`p-4 rounded-xl border transition-colors ${darkMode ? 'bg-gradient-to-br from-violet-900/20 to-purple-900/20 border-violet-700/50' : 'bg-gradient-to-br from-violet-50 to-purple-50 border-violet-200'}`}>
                        <label className={`block text-sm font-semibold mb-3 flex items-center gap-2 ${darkMode ? 'text-violet-300' : 'text-violet-700'}`}>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                            </svg>
                            AI Model
                        </label>
                        <div className={`grid grid-cols-1 sm:grid-cols-2 gap-2 ${isAnalyzing ? 'opacity-50 pointer-events-none' : ''}`}>
                            {GEMINI_MODELS.map((model) => (
                                <button
                                    key={model.id}
                                    onClick={() => setSelectedModel(model.id)}
                                    disabled={isAnalyzing}
                                    className={`p-3 rounded-lg text-left transition-all flex items-center justify-between ${selectedModel === model.id
                                        ? 'bg-violet-600 text-white shadow-lg shadow-violet-500/25'
                                        : (darkMode ? 'bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-700' : 'bg-white hover:bg-violet-50 text-gray-700 border border-gray-200')
                                        } ${isAnalyzing ? 'cursor-not-allowed' : ''}`}
                                >
                                    <div>
                                        <div className="font-medium text-sm">{model.name}</div>
                                        <div className={`text-xs ${selectedModel === model.id ? 'text-violet-200' : (darkMode ? 'text-gray-500' : 'text-gray-400')}`}>{model.description}</div>
                                    </div>
                                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded whitespace-nowrap ${selectedModel === model.id ? 'bg-white/20 text-white' :
                                        model.badge === 'NEWEST' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' :
                                            model.badge === 'NEW' ? 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400' :
                                                model.badge === 'FAST' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                                                    model.badge === 'DEFAULT' ? 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400' :
                                                        'bg-gray-100 text-gray-600'
                                        }`}>
                                        {model.badge}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Analyze Button */}
                <button
                    onClick={handleAnalyze}
                    disabled={isAnalyzing || !selectedImage}
                    className={`w-full py-3.5 rounded-xl font-bold text-white transition-all flex items-center justify-center gap-2 ${isAnalyzing || !selectedImage
                        ? 'bg-gray-500 cursor-not-allowed'
                        : 'bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 shadow-lg shadow-violet-500/25 hover:scale-[1.02] active:scale-[0.98]'
                        }`}
                >
                    {isAnalyzing ? (
                        <>
                            <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                            </svg>
                            Analyzing Image...
                        </>
                    ) : (
                        <>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                            Extract Prompt
                        </>
                    )}
                </button>

                {/* Error */}
                {error && (
                    <div className="mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm">
                        {error}
                    </div>
                )}

                {/* Results */}
                {analysisResult && (
                    <div className="mt-8 space-y-6">

                        {/* Quick Summary */}
                        <div className={`p-4 rounded-xl ${darkMode ? 'bg-gradient-to-r from-violet-900/30 to-purple-900/30 border border-violet-500/30' : 'bg-gradient-to-r from-violet-50 to-purple-50 border border-violet-200'}`}>
                            <div className="flex items-center justify-between mb-3">
                                <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Quick Summary</h3>
                                <button
                                    onClick={() => copyToClipboard(getQuickSummaryText(), 'quicksummary')}
                                    className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium transition-all ${copiedField === 'quicksummary'
                                        ? 'bg-green-500 text-white'
                                        : (darkMode ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' : 'bg-gray-100 hover:bg-gray-200 text-gray-600')
                                        }`}
                                >
                                    {copiedField === 'quicksummary' ? 'Copied!' : 'Copy'}
                                </button>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                                <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm ${darkMode ? 'bg-gray-800/70 text-gray-200' : 'bg-white/80 text-gray-700'}`}>
                                    <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Style:</span>
                                    <span className="font-medium">{analysisResult.style}</span>
                                </span>
                                <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm ${darkMode ? 'bg-gray-800/70 text-gray-200' : 'bg-white/80 text-gray-700'}`}>
                                    <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Mood:</span>
                                    <span className="font-medium">{analysisResult.mood}</span>
                                </span>
                                <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm ${darkMode ? 'bg-gray-800/70 text-gray-200' : 'bg-white/80 text-gray-700'}`}>
                                    <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Aspect:</span>
                                    <span className="font-medium">{analysisResult.aspectRatio || 'N/A'}</span>
                                </span>
                                <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm ${darkMode ? 'bg-gray-800/70 text-gray-200' : 'bg-white/80 text-gray-700'}`}>
                                    <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Quality:</span>
                                    <span className="font-medium">{analysisResult.technicalQuality}</span>
                                </span>
                            </div>
                        </div>

                        {/* Tags */}
                        {analysisResult.tags && analysisResult.tags.length > 0 && (
                            <div className={`p-4 rounded-xl ${darkMode ? 'bg-gray-800/50 border border-gray-700' : 'bg-gray-50 border border-gray-200'}`}>
                                <div className="flex items-center justify-between mb-2">
                                    <div className={`text-sm font-semibold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Tags</div>
                                    <button
                                        onClick={() => copyToClipboard(getTagsText(), 'tags')}
                                        className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium transition-all ${copiedField === 'tags'
                                            ? 'bg-green-500 text-white'
                                            : (darkMode ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' : 'bg-gray-100 hover:bg-gray-200 text-gray-600')
                                            }`}
                                    >
                                        {copiedField === 'tags' ? 'Copied!' : 'Copy'}
                                    </button>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {analysisResult.tags.map((tag, idx) => (
                                        <span
                                            key={idx}
                                            className={`px-2 py-1 rounded-lg text-xs font-medium ${darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}
                                        >
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Prompt Tabs */}
                        <div>
                            <div className="flex items-center justify-between mb-3">
                                <h3 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                                    Generated Prompts
                                </h3>
                                <button
                                    onClick={() => copyToClipboard(getActivePromptContent(), activePromptTab)}
                                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${copiedField === activePromptTab
                                        ? 'bg-green-500 text-white'
                                        : (darkMode ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' : 'bg-gray-100 hover:bg-gray-200 text-gray-600')
                                        }`}
                                >
                                    {copiedField === activePromptTab ? (
                                        <>
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                            </svg>
                                            Copied!
                                        </>
                                    ) : (
                                        <>
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                            </svg>
                                            Copy
                                        </>
                                    )}
                                </button>
                            </div>

                            {/* Tab Buttons */}
                            <div className="flex flex-wrap gap-2 mb-3">
                                {promptTabs.map((tab) => (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActivePromptTab(tab.id as any)}
                                        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${activePromptTab === tab.id
                                            ? (darkMode ? 'bg-violet-600 text-white' : 'bg-violet-500 text-white')
                                            : (darkMode ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' : 'bg-gray-100 hover:bg-gray-200 text-gray-600')
                                            }`}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>

                            {/* Prompt Content */}
                            <div className={`p-4 rounded-xl text-sm leading-relaxed ${activePromptTab === 'negative'
                                ? (darkMode ? 'bg-red-900/20 border border-red-500/30 text-gray-200' : 'bg-red-50 border border-red-200 text-gray-700')
                                : (darkMode ? 'bg-violet-900/20 border border-violet-500/30 text-gray-200' : 'bg-violet-50 border border-violet-200 text-gray-700')
                                }`}>
                                {getActivePromptContent()}
                            </div>
                        </div>

                        {/* Detailed Analysis Sections */}
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <h3 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                                    Detailed Analysis
                                </h3>
                                <button
                                    onClick={() => copyToClipboard(getDetailedAnalysisText(), 'detailed')}
                                    className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium transition-all ${copiedField === 'detailed'
                                        ? 'bg-green-500 text-white'
                                        : (darkMode ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' : 'bg-gray-100 hover:bg-gray-200 text-gray-600')
                                        }`}
                                >
                                    {copiedField === 'detailed' ? 'Copied!' : 'Copy All'}
                                </button>
                            </div>

                            {/* Subject Details */}
                            {analysisResult.subjectDetails && (
                                <CollapsibleSection title="Subject & Character" darkMode={darkMode} defaultOpen={true}>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
                                        <DetailItem label="Main Subject" value={analysisResult.subjectDetails.mainSubject} darkMode={darkMode} />
                                        <DetailItem label="Subject Type" value={analysisResult.subjectDetails.subjectType} darkMode={darkMode} />
                                        <DetailItem label="Appearance" value={analysisResult.subjectDetails.appearance} darkMode={darkMode} />
                                        <DetailItem label="Pose" value={analysisResult.subjectDetails.pose} darkMode={darkMode} />
                                        <DetailItem label="Expression" value={analysisResult.subjectDetails.expression} darkMode={darkMode} />
                                        <DetailItem label="Clothing" value={analysisResult.subjectDetails.clothing} darkMode={darkMode} />
                                        <DetailItem label="Accessories" value={analysisResult.subjectDetails.accessories} darkMode={darkMode} />
                                        <DetailItem label="Action" value={analysisResult.subjectDetails.action} darkMode={darkMode} />
                                        <DetailItem label="Scale" value={analysisResult.subjectDetails.scale} darkMode={darkMode} />
                                    </div>
                                </CollapsibleSection>
                            )}

                            {/* Lighting Details */}
                            {analysisResult.lightingDetails && (
                                <CollapsibleSection title="Lighting Analysis" darkMode={darkMode}>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
                                        <DetailItem label="Light Type" value={analysisResult.lightingDetails.lightType} darkMode={darkMode} />
                                        <DetailItem label="Direction" value={analysisResult.lightingDetails.direction} darkMode={darkMode} />
                                        <DetailItem label="Quality" value={analysisResult.lightingDetails.quality} darkMode={darkMode} />
                                        <DetailItem label="Temperature" value={analysisResult.lightingDetails.temperature} darkMode={darkMode} />
                                        <DetailItem label="Shadows" value={analysisResult.lightingDetails.shadows} darkMode={darkMode} />
                                        <DetailItem label="Highlights" value={analysisResult.lightingDetails.highlights} darkMode={darkMode} />
                                        <DetailItem label="Time of Day" value={analysisResult.lightingDetails.timeOfDay} darkMode={darkMode} />
                                        <DetailItem label="Lighting Setup" value={analysisResult.lightingDetails.lightingSetup} darkMode={darkMode} />
                                    </div>
                                </CollapsibleSection>
                            )}

                            {/* Color Analysis */}
                            {analysisResult.colorAnalysis && (
                                <CollapsibleSection title="Color Palette" darkMode={darkMode}>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
                                        <DetailItem label="Dominant Colors" value={analysisResult.colorAnalysis.dominantColors} darkMode={darkMode} />
                                        <DetailItem label="Color Palette" value={analysisResult.colorAnalysis.colorPalette} darkMode={darkMode} />
                                        <DetailItem label="Color Scheme" value={analysisResult.colorAnalysis.colorScheme} darkMode={darkMode} />
                                        <DetailItem label="Temperature" value={analysisResult.colorAnalysis.temperature} darkMode={darkMode} />
                                        <DetailItem label="Contrast" value={analysisResult.colorAnalysis.contrast} darkMode={darkMode} />
                                        <DetailItem label="Saturation" value={analysisResult.colorAnalysis.saturation} darkMode={darkMode} />
                                        <DetailItem label="Color Grading" value={analysisResult.colorAnalysis.colorGrading} darkMode={darkMode} />
                                        <DetailItem label="Accent Colors" value={analysisResult.colorAnalysis.accentColors} darkMode={darkMode} />
                                    </div>
                                </CollapsibleSection>
                            )}

                            {/* Composition Details */}
                            {analysisResult.compositionDetails && (
                                <CollapsibleSection title="Composition & Camera" darkMode={darkMode}>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
                                        <DetailItem label="Camera Angle" value={analysisResult.compositionDetails.cameraAngle} darkMode={darkMode} />
                                        <DetailItem label="Shot Type" value={analysisResult.compositionDetails.shotType} darkMode={darkMode} />
                                        <DetailItem label="Focal Length" value={analysisResult.compositionDetails.focalLength} darkMode={darkMode} />
                                        <DetailItem label="Depth of Field" value={analysisResult.compositionDetails.depthOfField} darkMode={darkMode} />
                                        <DetailItem label="Perspective" value={analysisResult.compositionDetails.perspective} darkMode={darkMode} />
                                        <DetailItem label="Rule of Thirds" value={analysisResult.compositionDetails.ruleOfThirds} darkMode={darkMode} />
                                        <DetailItem label="Leading Lines" value={analysisResult.compositionDetails.leadingLines} darkMode={darkMode} />
                                        <DetailItem label="Symmetry" value={analysisResult.compositionDetails.symmetry} darkMode={darkMode} />
                                        <DetailItem label="Negative Space" value={analysisResult.compositionDetails.negativeSpace} darkMode={darkMode} />
                                        <DetailItem label="Framing Elements" value={analysisResult.compositionDetails.framingElements} darkMode={darkMode} />
                                        <DetailItem label="Foreground" value={analysisResult.compositionDetails.foreground} darkMode={darkMode} />
                                        <DetailItem label="Midground" value={analysisResult.compositionDetails.midground} darkMode={darkMode} />
                                        <DetailItem label="Background" value={analysisResult.compositionDetails.background} darkMode={darkMode} />
                                    </div>
                                </CollapsibleSection>
                            )}

                            {/* Textures and Materials */}
                            {analysisResult.texturesAndMaterials && (
                                <CollapsibleSection title="Textures & Materials" darkMode={darkMode}>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
                                        <DetailItem label="Textures" value={analysisResult.texturesAndMaterials.textures} darkMode={darkMode} />
                                        <DetailItem label="Materials" value={analysisResult.texturesAndMaterials.materials} darkMode={darkMode} />
                                        <DetailItem label="Surface Details" value={analysisResult.texturesAndMaterials.surfaceDetails} darkMode={darkMode} />
                                        <DetailItem label="Skin Texture" value={analysisResult.texturesAndMaterials.skinTexture} darkMode={darkMode} />
                                        <DetailItem label="Fabric Details" value={analysisResult.texturesAndMaterials.fabricDetails} darkMode={darkMode} />
                                    </div>
                                </CollapsibleSection>
                            )}

                            {/* Environment Details */}
                            {analysisResult.environmentDetails && (
                                <CollapsibleSection title="Environment & Setting" darkMode={darkMode}>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
                                        <DetailItem label="Location Type" value={analysisResult.environmentDetails.locationType} darkMode={darkMode} />
                                        <DetailItem label="Setting" value={analysisResult.environmentDetails.setting} darkMode={darkMode} />
                                        <DetailItem label="Weather" value={analysisResult.environmentDetails.weather} darkMode={darkMode} />
                                        <DetailItem label="Atmosphere" value={analysisResult.environmentDetails.atmosphere} darkMode={darkMode} />
                                        <DetailItem label="Season" value={analysisResult.environmentDetails.season} darkMode={darkMode} />
                                        <DetailItem label="Time Context" value={analysisResult.environmentDetails.timeContext} darkMode={darkMode} />
                                        <DetailItem label="Background Elements" value={analysisResult.environmentDetails.backgroundElements} darkMode={darkMode} />
                                    </div>
                                </CollapsibleSection>
                            )}

                            {/* Artistic Style */}
                            {analysisResult.artisticStyle && (
                                <CollapsibleSection title="Artistic Style" darkMode={darkMode}>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
                                        <DetailItem label="Art Medium" value={analysisResult.artisticStyle.artMedium} darkMode={darkMode} />
                                        <DetailItem label="Render Style" value={analysisResult.artisticStyle.renderStyle} darkMode={darkMode} />
                                        <DetailItem label="Artist Reference" value={analysisResult.artisticStyle.artistReference} darkMode={darkMode} />
                                        <DetailItem label="Genre Style" value={analysisResult.artisticStyle.genreStyle} darkMode={darkMode} />
                                        <DetailItem label="Influences" value={analysisResult.artisticStyle.influences} darkMode={darkMode} />
                                    </div>
                                </CollapsibleSection>
                            )}

                            {/* Technical Details */}
                            {analysisResult.technicalDetails && (
                                <CollapsibleSection title="Technical Quality" darkMode={darkMode}>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
                                        <DetailItem label="Resolution" value={analysisResult.technicalDetails.resolution} darkMode={darkMode} />
                                        <DetailItem label="Focus Quality" value={analysisResult.technicalDetails.focusQuality} darkMode={darkMode} />
                                        <DetailItem label="Noise/Grain" value={analysisResult.technicalDetails.noiseGrain} darkMode={darkMode} />
                                        <DetailItem label="Lens Effects" value={analysisResult.technicalDetails.lensEffects} darkMode={darkMode} />
                                        <DetailItem label="Post Processing" value={analysisResult.technicalDetails.postProcessing} darkMode={darkMode} />
                                    </div>
                                </CollapsibleSection>
                            )}


                        </div>

                        {/* JSON Output */}
                        <CollapsibleSection title="Full JSON Output" darkMode={darkMode}>
                            <div className="flex justify-end mb-2">
                                <button
                                    onClick={() => copyToClipboard(JSON.stringify(cleanJsonOutput(analysisResult), null, 2), 'json')}
                                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${copiedField === 'json'
                                        ? 'bg-green-500 text-white'
                                        : (darkMode ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' : 'bg-gray-100 hover:bg-gray-200 text-gray-600')
                                        }`}
                                >
                                    {copiedField === 'json' ? 'Copied!' : 'Copy JSON'}
                                </button>
                            </div>
                            <pre className={`p-4 rounded-xl text-xs overflow-x-auto font-mono max-h-96 ${darkMode ? 'bg-gray-900 border border-gray-700 text-green-400' : 'bg-gray-900 border border-gray-200 text-green-400'}`}>
                                {JSON.stringify(cleanJsonOutput(analysisResult), null, 2)}
                            </pre>
                        </CollapsibleSection>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ImageToPrompt;
