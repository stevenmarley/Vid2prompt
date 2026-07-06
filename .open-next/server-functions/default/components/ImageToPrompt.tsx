'use client';

import React, { useState, useRef, useCallback } from 'react';

interface ImageToPromptProps {
    darkMode?: boolean;
}

// Default model for image analysis
const DEFAULT_IMAGE_MODEL = 'gemini-3.5-flash';

// Fallback models to try when the primary model is overloaded (503)
const FALLBACK_MODELS = [
    'gemini-3-flash-preview',
] as const;

const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 2000;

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
    gptImage?: string;
    nanaBananaPro?: string;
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
}> = ({ title, children, darkMode, defaultOpen = true }) => {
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
    const [isRetryable, setIsRetryable] = useState(false);
    const [copiedField, setCopiedField] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [activePromptTab, setActivePromptTab] = useState<'full' | 'short' | 'midjourney' | 'dalle' | 'sd' | 'flux' | 'gptimage' | 'nanabananapro' | 'negative'>('full');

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
        setIsRetryable(false);

        const modelsToTry = [DEFAULT_IMAGE_MODEL, ...FALLBACK_MODELS];
        let lastError: string | null = null;

        for (let i = 0; i < modelsToTry.length; i++) {
            const model = modelsToTry[i];
            try {
                const formData = new FormData();
                formData.append('image', selectedImage);
                formData.append('model', model);

                const response = await fetch(`/api/analyze-image-prompt`, {
                    method: 'POST',
                    body: formData
                });

                const result = await response.json();

                // If 503/429 and we have fallback models left, retry with next model
                if ((response.status === 503 || response.status === 429) && i < modelsToTry.length - 1) {
                    console.warn(`Model ${model} unavailable (${response.status}), trying fallback...`);
                    // Wait before retrying
                    await new Promise(resolve => setTimeout(resolve, RETRY_DELAY_MS));
                    continue;
                }

                if (!response.ok || !result.success) {
                    const isServerOverload = response.status === 503 || response.status === 429;
                    setIsRetryable(isServerOverload);
                    throw new Error(result.message || 'Analysis failed');
                }

                setAnalysisResult(result.data);
                setIsAnalyzing(false);
                return; // Success, exit
            } catch (err: any) {
                lastError = err.message || 'Failed to analyze image';
                // If it's a network error (not an API response), don't try fallbacks
                if (!err.message?.includes('overload') && !err.message?.includes('demand') && !err.message?.includes('quota') && !err.message?.includes('unavailable') && i === 0) {
                    // Check if it might still be retryable
                    const lowerMsg = (err.message || '').toLowerCase();
                    if (lowerMsg.includes('fetch') || lowerMsg.includes('network')) {
                        setIsRetryable(true);
                    }
                    break;
                }
            }
        }

        // All attempts failed
        setError(lastError || 'Failed to analyze image. Please try again.');
        setIsAnalyzing(false);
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
            case 'flux': return analysisResult.platformPrompts?.flux || analysisResult.fullPrompt || '';
            case 'gptimage': return analysisResult.platformPrompts?.gptImage || analysisResult.fullPrompt || '';
            case 'nanabananapro': return analysisResult.platformPrompts?.nanaBananaPro || analysisResult.fullPrompt || '';
            case 'negative': return analysisResult.negativePrompt || '';
            default: return '';
        }
    };

    const promptTabs = [
        { id: 'full', label: 'Full Prompt' },
        { id: 'midjourney', label: 'Midjourney' },
        { id: 'dalle', label: 'DALL-E' },
        { id: 'sd', label: 'Stable Diffusion' },
        { id: 'flux', label: 'Flux' },
        { id: 'gptimage', label: 'GPT Image' },
        { id: 'nanabananapro', label: 'Nano Banana Pro' },
        { id: 'negative', label: 'Negative' },
    ];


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
                    <div className="mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-sm">
                        <div className="flex items-start gap-3">
                            <svg className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.27 16.5c-.77.833.192 2.5 1.732 2.5z" />
                            </svg>
                            <div className="flex-1">
                                <p className="text-red-500 font-medium">{error}</p>
                                {isRetryable && (
                                    <p className={`text-xs mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                        All models were tried automatically. The service may be temporarily overloaded.
                                    </p>
                                )}
                            </div>
                            {isRetryable && (
                                <button
                                    onClick={handleAnalyze}
                                    disabled={isAnalyzing}
                                    className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium bg-red-500/20 hover:bg-red-500/30 text-red-400 transition-all"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                    </svg>
                                    Retry
                                </button>
                            )}
                        </div>
                    </div>
                )}

                {/* Results */}
                {analysisResult && (
                    <div className="mt-8 space-y-6">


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
