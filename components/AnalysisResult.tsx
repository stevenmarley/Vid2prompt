'use client';

import React, { useState, useEffect, useRef } from 'react';
import { AnalysisResult as AnalysisResultType, PromptVariation, Platform } from '@/types';
import { JsonViewer, highlightJson } from '@/components/JsonViewer';
import { PromptTemplates } from '@/components/PromptTemplates';
import { generateVariations } from '@/services/api';

interface AnalysisResultProps {
    result: AnalysisResultType;
    onGenerateImage?: (prompt: string) => void;
    onSaveEditedResult?: (result: AnalysisResultType) => void;
}

const DetailRow = ({ label, value }: { label: string, value: string | undefined }) => {
    // Hide row if value is empty, undefined, or a placeholder
    if (!value || value === '—' || value === '-' || value === 'N/A' || value === 'None' || value === 'Unknown' || value === 'Not specified' || value.trim() === '') {
        return null;
    }
    return (
        <div className="flex justify-between border-b border-gray-100 dark:border-gray-800 py-2 last:border-0 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors px-2 rounded">
            <span className="text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wide shrink-0">{label}</span>
            <span className="text-gray-900 dark:text-white text-sm font-medium text-right ml-4 break-words">{value}</span>
        </div>
    );
};

const NarrativeText = ({ text }: { text: string }) => {
    if (!text) return <span className="text-gray-400 italic text-xs">No description</span>;

    const formatText = (str: string) => {
        const parts = str.split(/(\*\*.*?\*\*)/g);
        return parts.map((part, i) => {
            if (part.startsWith('**') && part.endsWith('**')) {
                return <strong key={i} className="font-bold text-gray-900 dark:text-white">{part.slice(2, -2)}</strong>;
            }
            return part;
        });
    };

    // Split by existing lines or bullets
    let lines = text.split('\n').map(l => l.trim()).filter(l => l);

    // Logic for "complex" descriptions: 
    // If the description is a single long paragraph with multiple sentences, split it for readability.
    if (lines.length === 1 && lines[0].length > 140) {
        // Attempt to split by sentence endings while keeping punctuation
        const sentences = lines[0].match(/[^.!?]+[.!?]+(?:\s|$)/g);
        if (sentences && sentences.length > 2) {
            lines = sentences.map(s => s.trim());
        }
    }

    const isComplex = lines.length > 1;

    return (
        <div className="space-y-3">
            {lines.map((line, i) => {
                const startsWithBullet = /^[•\-\*]/.test(line);
                const startsWithNumber = /^\d+\.\s/.test(line);

                // If it's a multi-line "complex" description, render as bullet points
                if (isComplex || startsWithBullet || startsWithNumber) {
                    return (
                        <div key={i} className="flex items-start gap-3 ml-1 pl-3 border-l-2 border-brand-500/20 py-0.5 animate-fade-in" style={{ animationDelay: `${i * 50}ms` }}>
                            <span className="mt-2 w-1.5 h-1.5 rounded-full bg-brand-500 shrink-0 shadow-[0_0_8px_rgba(14,165,233,0.4)]"></span>
                            <span className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed break-words">
                                {formatText(line.replace(/^[•\-\*]\s*|^\d+\.\s*/, ''))}
                            </span>
                        </div>
                    );
                }

                // Default paragraph style for short descriptions
                return (
                    <p key={i} className="text-sm text-gray-800 dark:text-gray-200 leading-relaxed break-words animate-fade-in">
                        {formatText(line)}
                    </p>
                );
            })}
        </div>
    );
};



const JsonEditor = ({ value, onChange }: { value: string, onChange: (val: string) => void }) => {
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const highlightRef = useRef<HTMLDivElement>(null);

    const handleScroll = () => {
        if (textareaRef.current && highlightRef.current) {
            highlightRef.current.scrollTop = textareaRef.current.scrollTop;
            highlightRef.current.scrollLeft = textareaRef.current.scrollLeft;
        }
    };

    const highlighted = highlightJson(value);

    return (
        <div className="relative w-full h-[600px] font-mono text-xs md:text-sm bg-gray-50 dark:bg-[#0d1117] rounded-lg border border-gray-300 dark:border-gray-700 overflow-hidden shadow-inner">
            {/* Syntax highlighting layer - scrolls in sync with textarea */}
            <div
                ref={highlightRef}
                className="absolute inset-0 p-4 m-0 pointer-events-none whitespace-pre overflow-hidden"
                style={{ lineHeight: '1.5', fontFamily: 'inherit' }}
                dangerouslySetInnerHTML={{ __html: highlighted + '\n\n' }}
            />
            {/* Transparent textarea for editing - on top */}
            <textarea
                ref={textareaRef}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onScroll={handleScroll}
                spellCheck={false}
                className="absolute inset-0 w-full h-full p-4 m-0 bg-transparent caret-brand-500 focus:outline-none resize-none whitespace-pre overflow-auto"
                style={{
                    lineHeight: '1.5',
                    fontFamily: 'inherit',
                    color: 'transparent',
                    caretColor: '#0ea5e9',
                    WebkitTextFillColor: 'transparent'
                }}
            />
        </div>
    );
};

const IngredientCard = ({ title, content, icon }: { title: string, content: string, icon: React.ReactNode }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(content);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    if (!content || content.length < 3) return null;

    return (
        <div className="bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-gray-700/50 rounded-lg p-4 flex flex-col hover:border-brand-500/30 transition-colors group">
            <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-200">
                    <span className="text-brand-500">{icon}</span>
                    {title}
                </div>
                <button onClick={handleCopy} className="text-xs text-gray-400 hover:text-brand-500 transition-colors p-1" title="Copy ingredient">
                    {copied ? (
                        <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                    ) : (
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>
                    )}
                </button>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed whitespace-pre-wrap break-words">
                {content}
            </p>
        </div>
    );
};

export const AnalysisResult: React.FC<AnalysisResultProps> = ({ result: initialResult, onGenerateImage, onSaveEditedResult }) => {
    const [result, setResult] = useState<AnalysisResultType>(initialResult);
    const [viewMode, setViewMode] = useState<'TEXT' | 'JSON'>('TEXT');
    const [copiedPrompt, setCopiedPrompt] = useState(false);
    const [copiedAnalysis, setCopiedAnalysis] = useState(false);

    const [isEditing, setIsEditing] = useState(false);
    const [editValue, setEditValue] = useState('');
    const [editError, setEditError] = useState<string | null>(null);

    // Prompt Variations State
    const [variations, setVariations] = useState<PromptVariation[]>([]);
    const [isLoadingVariations, setIsLoadingVariations] = useState(false);
    const [variationError, setVariationError] = useState<string | null>(null);
    const [activeVariation, setActiveVariation] = useState<number>(0);
    const [showVariations, setShowVariations] = useState(false);

    // Templates State
    const [showTemplates, setShowTemplates] = useState(false);
    const [customPrompt, setCustomPrompt] = useState<string | null>(null);

    useEffect(() => { setResult(initialResult); }, [initialResult]);

    const handleCopyPrompt = () => {
        navigator.clipboard.writeText(result.generation?.prompt || result.description);
        setCopiedPrompt(true);
        setTimeout(() => setCopiedPrompt(false), 2000);
    };

    const handleCopyAnalysis = () => {
        const summary = `
VIDEO ANALYSIS SUMMARY
Title: ${result.title || 'Video Analysis'}
Description: ${result.description}
Duration: ${result.duration}

TECHNICAL SPECS:
- Resolution: ${result.technical?.resolution}
- FPS: ${result.technical?.fps}
- Aspect Ratio: ${result.technical?.aspectRatio}
- Lens: ${result.technical?.lens}
- Movement: ${result.technical?.cameraMoves}

STYLE & MOOD:
- Aesthetic: ${result.style?.aesthetic}
- Mood: ${result.style?.mood}
- Visual Style: ${result.style?.visualStyle}
- Lighting: ${result.style?.lighting}

GENERATION PROMPT:
${result.generation?.prompt}
      `.trim();

        navigator.clipboard.writeText(summary);
        setCopiedAnalysis(true);
        setTimeout(() => setCopiedAnalysis(false), 2000);
    };

    const handleExportJson = () => {
        const jsonString = JSON.stringify(result, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `analysis_${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const handleExportAllScenes = () => {
        if (!result.scenes || result.scenes.length === 0) return;
        const scenesData = result.scenes.map((scene, idx) => ({
            ...scene,
            globalContext: {
                videoTitle: result.title,
                videoDuration: result.duration,
                platform: result.generation?.platform
            }
        }));
        const jsonString = JSON.stringify(scenesData, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `all_scenes_${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const handleDownloadScene = (scene: any, sceneId: number) => {
        const sceneData = {
            ...scene,
            globalContext: {
                videoTitle: result.title,
                videoDuration: result.duration,
                platform: result.generation?.platform
            }
        };
        const jsonString = JSON.stringify(sceneData, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `scene_${sceneId}_${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const startEditing = () => {
        setEditValue(JSON.stringify(result, null, 2));
        setIsEditing(true);
        setEditError(null);
    };

    const cancelEditing = () => {
        setIsEditing(false);
        setEditError(null);
    };

    const saveEditing = () => {
        try {
            const parsed = JSON.parse(editValue);
            setResult(parsed);
            setIsEditing(false);
            setEditError(null);
            if (onSaveEditedResult) {
                onSaveEditedResult(parsed);
            }
        } catch (e: any) {
            setEditError("Invalid JSON: " + e.message);
        }
    };

    const buildString = (parts: (string | undefined)[]) => {
        return parts.filter(p => p && p !== 'None' && p !== 'Unknown' && p !== 'Standard').join(', ');
    };

    // Generate prompt variations
    const handleGenerateVariations = async () => {
        setIsLoadingVariations(true);
        setVariationError(null);
        try {
            const platform = (result.generation?.platform || 'General') as Platform;
            const data = await generateVariations(result, platform);
            setVariations(data);
            setShowVariations(true);
            setActiveVariation(0);
        } catch (error: any) {
            setVariationError(error.message || 'Failed to generate variations');
        } finally {
            setIsLoadingVariations(false);
        }
    };

    // Handle template application
    const handleApplyTemplate = (generatedPrompt: string) => {
        setCustomPrompt(generatedPrompt);
        setCopiedPrompt(false);
    };

    // Copy variation prompt
    const handleCopyVariation = (prompt: string) => {
        navigator.clipboard.writeText(prompt);
    };

    const ingredients = {
        subject: buildString([
            typeof result.content?.characters === 'string' ? result.content?.characters : (Array.isArray(result.content?.characters) ? result.content.characters.map((c: any) => c.identity || c.name || JSON.stringify(c)).join(', ') : undefined),
            typeof result.content?.actions === 'string' ? result.content?.actions : (result.content?.actions as any)?.primary_action
        ]),
        style: buildString([result.style?.visualStyle, result.style?.aesthetic, result.style?.palette]),
        camera: buildString([result.technical?.videoType, result.technical?.cameraMoves, result.style?.cameraAngle, result.technical?.framing, result.technical?.lens]),
        atmosphere: buildString([result.style?.lighting, result.style?.mood, result.style?.colorGrade])
    };

    return (
        <div className="space-y-6">
            {/* Antigravity Theme Styles - Global Scope within Component */}

            <div className="grid md:grid-cols-3 gap-6">
                <div className="md:col-span-2 bg-white dark:bg-dark-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 shadow-lg flex flex-col transition-colors duration-300">
                    <div className="flex justify-between items-start mb-4">
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white leading-tight">{result.title || "Video Analysis"}</h1>
                        {result.sourceType === 'youtube' && <span className="text-xs bg-red-600 text-white px-2 py-1 rounded">YouTube</span>}
                    </div>
                    <p className="text-gray-600 dark:text-gray-300 leading-relaxed text-sm md:text-base flex-1 break-words">{result.description}</p>
                </div>
                <div className="md:col-span-1 bg-white dark:bg-dark-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 shadow-lg flex flex-col justify-center transition-colors duration-300">
                    <h3 className="text-brand-600 dark:text-brand-500 text-xs font-bold uppercase tracking-wider mb-4 flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2-2v10a2 2 0 002 2zM9 9h6v6H9V9z" /></svg>
                        Technical Specs
                    </h3>
                    <div className="space-y-3 bg-gray-50 dark:bg-dark-900/50 p-4 rounded-lg border border-gray-100 dark:border-gray-800">
                        <div className="flex justify-between items-center border-b border-gray-200 dark:border-gray-800 pb-2">
                            <span className="text-gray-500 dark:text-gray-400 text-sm shrink-0">Resolution</span>
                            <span className="text-gray-900 dark:text-white font-mono text-sm break-all text-right ml-2">{result.technical?.resolution}</span>
                        </div>
                        <div className="flex justify-between items-center border-b border-gray-200 dark:border-gray-800 pb-2">
                            <span className="text-gray-500 dark:text-gray-400 text-sm shrink-0">FPS</span>
                            <span className="text-gray-900 dark:text-white font-mono text-sm break-all text-right ml-2">{result.technical?.fps}</span>
                        </div>
                        <div className="flex justify-between items-center border-b border-gray-200 dark:border-gray-800 pb-2">
                            <span className="text-gray-500 dark:text-gray-400 text-sm shrink-0">Aspect Ratio</span>
                            <span className="text-gray-900 dark:text-white font-mono text-sm break-all text-right ml-2">{result.technical?.aspectRatio}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-gray-500 dark:text-gray-400 text-sm shrink-0">Duration</span>
                            <span className="text-gray-900 dark:text-white font-mono text-sm break-all text-right ml-2">{result.duration}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-gray-100 dark:bg-dark-800/50 p-2 rounded-lg border border-gray-200 dark:border-gray-800">
                <div className="flex gap-1 bg-gray-100 dark:bg-dark-900/50 p-1 rounded-lg border border-gray-200 dark:border-gray-800 w-full md:w-auto">
                    {['TEXT', 'JSON'].map((mode) => (
                        <button
                            key={mode}
                            onClick={() => { setViewMode(mode as 'TEXT' | 'JSON'); setIsEditing(false); }}
                            className={`flex-1 md:flex-none px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${!isEditing && viewMode === mode
                                ? 'bg-white dark:bg-dark-800 text-brand-600 dark:text-brand-400 shadow-sm ring-1 ring-black/5 dark:ring-white/10'
                                : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200/50 dark:hover:bg-white/5'
                                }`}
                        >
                            {mode === 'TEXT' ? 'Detailed Analysis' : 'JSON Source'}
                        </button>
                    ))}
                </div>
                <div className="flex gap-2 w-full md:w-auto overflow-x-auto p-1">
                    {isEditing ? (
                        <>
                            <button onClick={saveEditing} className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600 hover:bg-green-500 text-white rounded-md text-sm font-medium transition-colors shadow-sm"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>Save Changes</button>
                            <button onClick={cancelEditing} className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-md text-sm font-medium transition-colors">Cancel</button>
                        </>
                    ) : (
                        <>
                            <button onClick={handleCopyAnalysis} className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-dark-700 hover:bg-gray-50 dark:hover:bg-dark-600 text-brand-600 dark:text-brand-400 border border-gray-200 dark:border-gray-600 rounded-md text-sm font-medium transition-colors shadow-sm whitespace-nowrap">
                                {copiedAnalysis ? (
                                    <><svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>Copied Analysis</>
                                ) : (
                                    <><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>Copy Analysis</>
                                )}
                            </button>
                            <button onClick={startEditing} className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-dark-700 hover:bg-gray-50 dark:hover:bg-dark-600 text-brand-600 dark:text-brand-400 border border-gray-200 dark:border-gray-600 rounded-md text-sm font-medium transition-colors shadow-sm whitespace-nowrap"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>Edit Results</button>
                            {result.scenes && result.scenes.length > 0 && (
                                <button onClick={handleExportAllScenes} className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-md text-sm font-medium transition-all shadow-sm whitespace-nowrap"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>Export All Scenes ({result.scenes.length})</button>
                            )}
                            <button onClick={handleExportJson} className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-600 hover:bg-brand-500 text-white rounded-md text-sm font-medium transition-colors shadow-sm whitespace-nowrap"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>Export JSON</button>
                        </>
                    )}
                </div>
            </div>

            {isEditing ? (
                <div className="bg-white dark:bg-dark-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 shadow-lg">
                    <div className="mb-2 flex justify-between items-center">
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Editing JSON Output</span>
                            <span className="bg-brand-500/10 text-brand-600 dark:text-brand-400 text-[10px] px-1.5 py-0.5 rounded font-bold uppercase">Live Highlighting</span>
                        </div>
                        {editError && <span className="text-xs text-red-500 font-medium">{editError}</span>}
                    </div>
                    <JsonEditor value={editValue} onChange={setEditValue} />
                    <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">Changes made here will reflect in the "Detailed Analysis" view upon saving.</div>
                </div>
            ) : viewMode === 'JSON' ? (
                <div className="space-y-8 animate-fade-in">
                    <JsonViewer data={result} />

                    {/* Separate JSON Block for Each Scene */}
                    {result.scenes && result.scenes.length > 0 && (
                        <div className="bg-white dark:bg-dark-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg overflow-hidden">
                            {/* Sticky Header */}
                            <div className="sticky top-0 z-10 flex items-center justify-between px-4 py-3 bg-gradient-to-r from-blue-50 to-sky-50 dark:from-blue-900/20 dark:to-sky-900/20 border-b border-gray-200 dark:border-gray-700">
                                <div className="flex items-center gap-3">
                                    <div className="flex items-center gap-2">
                                        <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                        </svg>
                                        <span className="font-bold text-gray-900 dark:text-white">Individual Scene JSON Blocks</span>
                                    </div>
                                    <span className="bg-blue-600 text-white text-xs font-bold px-2.5 py-1 rounded-full">
                                        {result.scenes.length} {result.scenes.length === 1 ? 'scene' : 'scenes'}
                                    </span>
                                </div>
                                <span className="text-xs text-gray-500 dark:text-gray-400 hidden sm:block">Scroll to navigate • Click to expand</span>
                            </div>
                            {/* Scrollable Scene Container */}
                            <div className="p-4 space-y-4 max-h-[70vh] overflow-y-auto scroll-smooth">
                                {result.scenes.map((scene, idx) => (
                                    <div key={idx} className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                                        {/* Scene Header - Sticky within container */}
                                        <div className="sticky top-0 z-5 flex items-center justify-between px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                                            <div className="flex items-center gap-3">
                                                <span className="bg-blue-600 text-white px-2.5 py-1 rounded-lg text-xs font-bold shadow-sm">
                                                    SCENE {scene.id}
                                                </span>
                                                <span className="text-sm text-gray-600 dark:text-gray-300 font-mono bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded">
                                                    {scene.start} → {scene.end}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                {/* Copy Button */}
                                                <button
                                                    onClick={() => navigator.clipboard.writeText(JSON.stringify(scene, null, 2))}
                                                    className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold transition-all shadow-sm"
                                                    title="Copy JSON to clipboard"
                                                >
                                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                                                    </svg>
                                                    Copy
                                                </button>
                                                {/* Export Button */}
                                                <button
                                                    onClick={() => handleDownloadScene(scene, scene.id)}
                                                    className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600 hover:bg-green-500 text-white rounded-lg text-xs font-semibold transition-all shadow-sm"
                                                    title="Download as JSON file"
                                                >
                                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                                    </svg>
                                                    Export
                                                </button>
                                            </div>
                                        </div>
                                        {/* Scene JSON - Scrollable */}
                                        <div className="relative">
                                            <pre className="bg-[#0d1117] text-gray-300 p-4 text-xs font-mono overflow-x-auto max-h-[350px] overflow-y-auto scrollbar-thin">
                                                <code dangerouslySetInnerHTML={{ __html: highlightJson(JSON.stringify(scene, null, 2)) }} />
                                            </pre>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {onGenerateImage && (
                        <div className="bg-brand-500/5 dark:bg-brand-500/10 border border-brand-500/20 dark:border-brand-500/30 rounded-2xl p-8 flex flex-col items-center text-center">
                            <div className="w-16 h-16 bg-brand-500/10 dark:bg-brand-500/20 text-brand-600 dark:text-brand-400 rounded-full flex items-center justify-center mb-6 ring-4 ring-brand-500/5">
                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Transform JSON into Vision?</h3>
                            <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-md leading-relaxed">
                                We've processed the metadata and visual hierarchy. Would you like to generate a high-fidelity AI image using the optimized prompt?
                            </p>
                            <button
                                onClick={() => onGenerateImage(result.generation?.prompt || result.description)}
                                className="group relative flex items-center gap-3 px-10 py-4 bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-400 text-white rounded-2xl font-bold shadow-2xl shadow-brand-500/30 transition-all hover:scale-105 active:scale-95 overflow-hidden"
                            >
                                <span className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></span>
                                <span className="relative">Generate Image from Analysis</span>
                                <svg className="w-5 h-5 relative group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                            </button>
                        </div>
                    )}
                </div>
            ) : (
                <>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div className="bg-white dark:bg-dark-800 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-lg flex flex-col transition-colors duration-300">
                            <h3 className="text-brand-600 dark:text-brand-400 font-semibold mb-4 flex items-center gap-2 text-sm uppercase tracking-wider"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" /></svg>Style & Aesthetic</h3>
                            <div className="space-y-1 flex-1">
                                <DetailRow label="Aesthetic" value={result.style?.aesthetic} />
                                <DetailRow label="Visual Style" value={result.style?.visualStyle} />
                                <DetailRow label="Mood" value={result.style?.mood} />
                                <DetailRow label="Tone" value={result.style?.tone} />
                                <DetailRow label="Lighting" value={result.style?.lighting} />
                                <DetailRow label="Color Grade" value={result.style?.colorGrade} />
                                <DetailRow label="Contrast" value={result.style?.contrast} />
                                <DetailRow label="Saturation" value={result.style?.saturation} />
                                <DetailRow label="Texture" value={result.style?.texture} />
                                <DetailRow label="Camera Angle" value={result.style?.cameraAngle} />
                                <DetailRow label="Room Style" value={result.style?.roomStyle} />
                                <DetailRow label="Era/Period" value={result.style?.era} />
                                <DetailRow label="Genre" value={result.style?.genre} />
                                <div className="mt-4 pt-2 border-t border-gray-100 dark:border-gray-800"><span className="text-gray-500 text-xs block mb-2 uppercase tracking-wide">Palette</span><p className="text-gray-800 dark:text-gray-300 text-sm leading-snug break-words">{result.style?.palette}</p></div>
                            </div>
                        </div>
                        <div className="bg-white dark:bg-dark-800 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-lg flex flex-col transition-colors duration-300">
                            <h3 className="text-brand-600 dark:text-brand-400 font-semibold mb-4 flex items-center gap-2 text-sm uppercase tracking-wider"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>Camera & Technical</h3>
                            <div className="space-y-1">
                                <DetailRow label="Video Type" value={result.technical?.videoType} />
                                <DetailRow label="Resolution" value={result.technical?.resolution} />
                                <DetailRow label="FPS" value={result.technical?.fps} />
                                <DetailRow label="Aspect Ratio" value={result.technical?.aspectRatio} />
                                <DetailRow label="Lens" value={result.technical?.lens} />
                                <DetailRow label="Texture" value={result.technical?.cameraTexture} />
                                <DetailRow label="Framing" value={result.technical?.framing} />
                                <DetailRow label="Movement" value={result.technical?.cameraMoves} />
                                <DetailRow label="Stabilization" value={result.technical?.stabilization} />
                                <DetailRow label="Depth of Field" value={result.technical?.depthOfField} />
                                <DetailRow label="Focus Mode" value={result.technical?.focusMode} />
                                <DetailRow label="Shutter Speed" value={result.technical?.shutterSpeed} />
                            </div>
                        </div>
                        <div className="bg-white dark:bg-dark-800 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-lg flex flex-col transition-colors duration-300">
                            <h3 className="text-brand-600 dark:text-brand-400 font-semibold mb-4 flex items-center gap-2 text-sm uppercase tracking-wider"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>Content & Dynamics</h3>
                            <div className="space-y-1 flex-1">
                                <DetailRow label="Characters" value={typeof result.content?.characters === 'string' ? result.content?.characters : (Array.isArray(result.content?.characters) ? result.content.characters.map((c: any) => c.identity || c.name || JSON.stringify(c)).join(', ') : 'None')} />
                                <DetailRow label="Actions" value={typeof result.content?.actions === 'string' ? result.content?.actions : result.content?.actions?.primary_action} />
                                <DetailRow label="Motion" value={typeof result.content?.actions === 'object' ? (result.content?.actions as any)?.motion_direction : undefined} />
                                <DetailRow label="Emotions" value={result.content?.emotions} />
                                <DetailRow label="Objects" value={typeof result.content?.objects === 'string' ? result.content?.objects : (Array.isArray(result.content?.objects) ? result.content.objects.map((o: any) => o.name || JSON.stringify(o)).join(', ') : 'None')} />
                                <DetailRow label="Environment" value={result.content?.environment_details?.foreground} />
                                <DetailRow label="Background" value={result.content?.environment_details?.background} />
                                <DetailRow label="Textures" value={result.content?.textures} />
                                <DetailRow label="Light Interaction" value={result.content?.light_interaction} />
                                <DetailRow label="Spatial Composition" value={result.content?.spatial_composition} />
                                <DetailRow label="Physics" value={result.content?.physics} />
                                <DetailRow label="Particles" value={result.content?.particles} />
                                {result.content?.textDetected && result.content?.textDetected !== "None" && (<DetailRow label="Text Detected" value={result.content?.textDetected} />)}
                            </div>
                        </div>
                        <div className="bg-white dark:bg-dark-800 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-lg flex flex-col transition-colors duration-300">
                            <h3 className="text-brand-600 dark:text-brand-400 font-semibold mb-4 flex items-center gap-2 text-sm uppercase tracking-wider"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>Audio</h3>
                            <div className="space-y-1">
                                <DetailRow label="Music Mood" value={result.audio?.musicMood} />
                                <DetailRow label="Music Genre" value={result.audio?.musicGenre} />
                                <DetailRow label="Tempo" value={result.audio?.tempo} />
                                <DetailRow label="Dialogue" value={result.audio?.dialogue} />
                                <DetailRow label="Speaker" value={result.audio?.speaker} />
                                <DetailRow label="Voice Type" value={result.audio?.voiceType} />
                                <DetailRow label="Emotional Tone" value={result.audio?.emotionalTone} />
                                <DetailRow label="SFX" value={result.audio?.sfx} />
                                <DetailRow label="Ambience" value={result.audio?.ambience} />
                                <DetailRow label="Volume" value={result.audio?.volume} />
                                <DetailRow label="Audio Quality" value={result.audio?.quality} />
                            </div>
                        </div>
                        <div className="md:col-span-2 lg:col-span-2 bg-white dark:bg-dark-800 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-lg flex flex-col transition-colors duration-300">
                            <h3 className="text-brand-600 dark:text-brand-400 font-semibold mb-4 flex items-center gap-2 text-sm uppercase tracking-wider"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" /></svg>Generation Parameters</h3>
                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="space-y-3">
                                    <div><span className="text-red-500 dark:text-red-400 text-xs uppercase font-bold tracking-wider block mb-1">Negative Prompts</span><p className="text-gray-700 dark:text-gray-300 text-xs leading-relaxed bg-red-50 dark:bg-red-900/10 p-2 rounded border border-red-200 dark:border-red-900/30 break-words">{result.generation?.negativePrompts || "None"}</p></div>
                                    <div><span className="text-blue-500 dark:text-blue-400 text-xs uppercase font-bold tracking-wider block mb-1">Style Keywords</span><p className="text-gray-700 dark:text-gray-300 text-xs leading-relaxed bg-blue-50 dark:bg-blue-900/10 p-2 rounded border border-blue-200 dark:border-blue-900/30 break-words">{result.generation?.styleKeywords || result.style?.visualStyle || "None"}</p></div>
                                </div>
                                <div className="space-y-3">
                                    <div><span className="text-gray-500 dark:text-gray-400 text-xs uppercase font-bold tracking-wider block mb-1">Global Constraints</span><p className="text-gray-700 dark:text-gray-300 text-xs leading-relaxed border-l-2 border-orange-500/30 pl-2 break-words">{result.generation?.globalConstraints || "None"}</p></div>
                                    <div><span className="text-gray-500 dark:text-gray-400 text-xs uppercase font-bold tracking-wider block mb-1">Avoid</span><p className="text-gray-700 dark:text-gray-300 text-xs leading-relaxed border-l-2 border-red-500/30 pl-2 break-words">{result.generation?.avoid || "None"}</p></div>
                                    <div><span className="text-gray-500 dark:text-gray-400 text-xs uppercase font-bold tracking-wider block mb-1">Transitions</span><p className="text-gray-700 dark:text-gray-300 text-xs leading-relaxed border-l-2 border-purple-500/30 pl-2 break-words">{result.generation?.transitions || "None"}</p></div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-gradient-to-br from-brand-50 to-white dark:from-brand-900/20 dark:to-dark-800 border border-brand-200 dark:border-brand-500/30 rounded-xl p-6 relative group shadow-xl transition-colors duration-300">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 border-b border-gray-200 dark:border-white/10 pb-4 gap-4">
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Master Prompt</h3>
                            <div className="flex gap-2 w-full md:w-auto flex-wrap">
                                <button
                                    onClick={handleCopyPrompt}
                                    className="flex-1 md:flex-none bg-white dark:bg-dark-700 hover:bg-gray-50 dark:hover:bg-dark-600 text-gray-900 dark:text-white px-4 py-2 rounded-lg text-xs font-semibold border border-gray-200 dark:border-gray-600 transition-all shadow-sm flex items-center justify-center gap-1.5"
                                >
                                    {copiedPrompt ? (
                                        <><svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>Copied!</>
                                    ) : (
                                        <><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>Copy Prompt</>
                                    )}
                                </button>
                                <button
                                    onClick={handleGenerateVariations}
                                    disabled={isLoadingVariations}
                                    className="flex-1 md:flex-none bg-purple-600 hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-purple-500/20"
                                >
                                    {isLoadingVariations ? (
                                        <><svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>Generating...</>
                                    ) : (
                                        <><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>Generate Variations</>
                                    )}
                                </button>
                                <button
                                    onClick={() => setShowTemplates(!showTemplates)}
                                    className={`flex-1 md:flex-none px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 border ${showTemplates ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white dark:bg-dark-700 text-gray-900 dark:text-white border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-dark-600'}`}
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6z" /></svg>
                                    Templates
                                </button>
                                {onGenerateImage && (
                                    <button
                                        onClick={() => onGenerateImage(customPrompt || result.generation?.prompt || result.description)}
                                        className="flex-1 md:flex-none bg-brand-600 hover:bg-brand-500 text-white px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-brand-500/20"
                                    >
                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                        Generate Visual
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Custom Prompt (from template) */}
                        {customPrompt && (
                            <div className="mb-4 p-3 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800/30">
                                <div className="flex justify-between items-start mb-2">
                                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">Custom Template Applied</span>
                                    <button onClick={() => setCustomPrompt(null)} className="text-xs text-indigo-500 hover:text-indigo-700 dark:hover:text-indigo-300">Clear</button>
                                </div>
                                <p className="text-sm text-indigo-800 dark:text-indigo-200 leading-relaxed break-words">{customPrompt}</p>
                            </div>
                        )}

                        {/* Templates Panel */}
                        {showTemplates && (
                            <div className="mb-4 p-4 rounded-xl bg-white dark:bg-dark-900/50 border border-gray-200 dark:border-gray-700">
                                <PromptTemplates
                                    analysisResult={result}
                                    platform={(result.generation?.platform || 'General') as Platform}
                                    onApplyTemplate={handleApplyTemplate}
                                />
                            </div>
                        )}

                        {/* Variations Panel */}
                        {showVariations && variations.length > 0 && (
                            <div className="mb-4 p-4 rounded-xl bg-purple-50 dark:bg-purple-900/10 border border-purple-200 dark:border-purple-800/30">
                                <div className="flex items-center justify-between mb-3">
                                    <span className="text-sm font-bold text-purple-700 dark:text-purple-300">Prompt Variations</span>
                                    <button onClick={() => setShowVariations(false)} className="text-xs text-purple-500 hover:text-purple-700">Hide</button>
                                </div>
                                <div className="flex gap-2 mb-3">
                                    {variations.map((v, i) => (
                                        <button
                                            key={i}
                                            onClick={() => setActiveVariation(i)}
                                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all capitalize ${activeVariation === i ? 'bg-purple-600 text-white' : 'bg-white dark:bg-dark-800 text-purple-600 dark:text-purple-400 border border-purple-200 dark:border-purple-700 hover:bg-purple-100 dark:hover:bg-purple-900/30'}`}
                                        >
                                            {v.style}
                                        </button>
                                    ))}
                                </div>
                                <div className="p-3 rounded-lg bg-white dark:bg-dark-800 border border-purple-100 dark:border-purple-900/30">
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <span className="text-sm font-semibold text-gray-800 dark:text-white">{variations[activeVariation]?.name}</span>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{variations[activeVariation]?.description}</p>
                                        </div>
                                        <button
                                            onClick={() => handleCopyVariation(variations[activeVariation]?.prompt || '')}
                                            className="text-xs px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded hover:bg-purple-200 dark:hover:bg-purple-800/40 transition-colors"
                                        >
                                            Copy
                                        </button>
                                    </div>
                                    <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed break-words max-h-40 overflow-y-auto">{variations[activeVariation]?.prompt}</p>
                                </div>
                            </div>
                        )}

                        {variationError && (
                            <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/30 text-sm text-red-600 dark:text-red-400">
                                {variationError}
                            </div>
                        )}

                        <div className="bg-gray-50 dark:bg-black/30 p-4 rounded-lg border border-gray-200 dark:border-white/5 font-light leading-relaxed text-gray-800 dark:text-brand-50 text-lg max-h-[400px] overflow-y-auto custom-scrollbar whitespace-pre-wrap break-words">{customPrompt || result.generation?.prompt}</div>
                    </div>

                    <div className="bg-white dark:bg-dark-800 border border-gray-200 dark:border-gray-800 rounded-xl p-6 shadow-lg transition-colors duration-300">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2"><svg className="w-5 h-5 text-brand-600 dark:text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>Prompt Ingredients</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Modular prompt components extracted from the video. Copy specific parts to build custom prompts.</p>
                        <div className="grid md:grid-cols-2 gap-4">
                            <IngredientCard title="Subject & Content" content={ingredients.subject} icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>} />
                            <IngredientCard title="Art Style" content={ingredients.style} icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" /></svg>} />
                            <IngredientCard title="Camera & Tech" content={ingredients.camera} icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>} />
                            <IngredientCard title="Lighting & Atmosphere" content={ingredients.atmosphere} icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>} />
                        </div>
                    </div>

                    <div className="bg-white dark:bg-dark-800 border border-gray-200 dark:border-gray-800 rounded-xl p-6 shadow-lg transition-colors duration-300">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2"><svg className="w-5 h-5 text-brand-600 dark:text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>Scene Breakdown</h3>
                        <div className="space-y-6 relative">
                            <div className="absolute left-10 md:left-[3.75rem] top-0 bottom-0 w-px bg-gradient-to-b from-brand-500/50 via-gray-200 dark:via-gray-800 to-brand-500/50 hidden md:block opacity-50"></div>

                            {result.scenes?.map((scene, idx) => (
                                <div key={idx} className="bg-gray-50/50 dark:bg-black/20 p-6 rounded-2xl border border-gray-200 dark:border-gray-700/50 hover:border-brand-500/40 transition-all group relative z-10 shadow-sm hover:shadow-brand-500/5">
                                    <div className="flex flex-col md:flex-row gap-8">
                                        <div className="md:w-32 flex-shrink-0 flex flex-row md:flex-col items-center md:items-start justify-between md:justify-start gap-3">
                                            <div className="flex flex-col items-center md:items-start gap-1">
                                                <span className="bg-brand-600 text-white px-3 py-1 rounded font-bold text-[10px] tracking-widest uppercase border border-brand-500/30">
                                                    SCENE {scene.id}
                                                </span>
                                                <div className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400 font-mono text-[10px] font-medium">
                                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                                    {scene.start} — {scene.end}
                                                </div>
                                                {scene.motionIntensity && scene.motionIntensity !== 'moderate' && (
                                                    <span className={`text-[8px] font-bold uppercase px-1.5 py-0.5 rounded ${scene.motionIntensity === 'intense' || scene.motionIntensity === 'fast'
                                                        ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'
                                                        : scene.motionIntensity === 'static' || scene.motionIntensity === 'slow'
                                                            ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
                                                            : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                                                        }`}>
                                                        {scene.motionIntensity}
                                                    </span>
                                                )}
                                            </div>

                                            {/* Action Buttons for Scene */}
                                            <div className="flex flex-col gap-2 mt-2 w-full">
                                                <button
                                                    onClick={() => navigator.clipboard.writeText(JSON.stringify(scene, null, 2))}
                                                    className="w-full text-[9px] font-bold uppercase tracking-wider py-1.5 px-2 bg-brand-500/10 text-brand-600 dark:text-brand-400 rounded hover:bg-brand-500/20 transition-colors border border-brand-500/20 flex items-center justify-center gap-1"
                                                    title="Copy this scene as a standalone JSON"
                                                >
                                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>
                                                    Copy JSON
                                                </button>
                                                <button
                                                    onClick={() => handleDownloadScene(scene, scene.id)}
                                                    className="w-full text-[9px] font-bold uppercase tracking-wider py-1.5 px-2 bg-green-500/10 text-green-600 dark:text-green-400 rounded hover:bg-green-500/20 transition-colors border border-green-500/20 flex items-center justify-center gap-1"
                                                    title="Download this scene as a JSON file"
                                                >
                                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                                                    Download
                                                </button>
                                                {scene.prompt && (
                                                    <button
                                                        onClick={() => navigator.clipboard.writeText(scene.prompt)}
                                                        className="w-full text-[9px] font-bold uppercase tracking-wider py-1.5 px-2 bg-purple-500/10 text-purple-600 dark:text-purple-400 rounded hover:bg-purple-500/20 transition-colors border border-purple-500/20 flex items-center justify-center gap-1"
                                                        title="Copy generation prompt for this scene"
                                                    >
                                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" /></svg>
                                                        Prompt
                                                    </button>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex-1 min-w-0 space-y-4">
                                            {/* Scene Context Badge */}
                                            {scene.sceneContext && scene.sceneContext !== 'Unknown' && (
                                                <div className="inline-flex items-center gap-1.5 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 px-2 py-1 rounded-full text-[10px] font-semibold">
                                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" /></svg>
                                                    {scene.sceneContext}
                                                </div>
                                            )}

                                            <div>
                                                <h4 className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
                                                    Visual Narrative
                                                </h4>
                                                <NarrativeText text={scene.description} />
                                            </div>

                                            {/* Detected Elements */}
                                            {scene.detectedElements && scene.detectedElements.length > 0 && (
                                                <div>
                                                    <h4 className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] mb-2">
                                                        Detected Elements
                                                    </h4>
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {scene.detectedElements.map((element: string, i: number) => (
                                                            <span key={i} className="bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 px-2 py-0.5 rounded text-[10px] font-medium">
                                                                {element}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Unique Attributes */}
                                            {scene.uniqueAttributes && scene.uniqueAttributes.length > 0 && (
                                                <div>
                                                    <h4 className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-[0.2em] mb-2">
                                                        Unique Effects
                                                    </h4>
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {scene.uniqueAttributes.map((attr: string, i: number) => (
                                                            <span key={i} className="bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 px-2 py-0.5 rounded text-[10px] font-medium">
                                                                ✨ {attr}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Scene Specific Generation Prompt Display */}
                                            {scene.prompt && (
                                                <div className="bg-purple-50/50 dark:bg-purple-900/10 p-3 rounded-lg border border-purple-200/50 dark:border-purple-800/30">
                                                    <div className="text-[9px] font-bold text-purple-500 dark:text-purple-400 uppercase tracking-widest mb-1">
                                                        Generation Prompt
                                                    </div>
                                                    <p className="text-xs text-purple-900/80 dark:text-purple-100/80 font-mono leading-relaxed break-words">
                                                        {scene.prompt}
                                                    </p>
                                                </div>
                                            )}

                                        </div>

                                        <div className="md:w-56 flex-shrink-0 flex flex-col gap-3">
                                            <div className="grid grid-cols-2 md:grid-cols-1 gap-2">
                                                <div className="bg-white dark:bg-dark-900/80 p-3 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                                                    <span className="text-[9px] text-gray-400 uppercase font-black tracking-wider block mb-1">Action</span>
                                                    <span className="text-xs text-gray-800 dark:text-gray-200 font-medium leading-tight break-words">{scene.action}</span>
                                                </div>
                                                <div className="bg-white dark:bg-dark-900/80 p-3 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                                                    <span className="text-[9px] text-gray-400 uppercase font-black tracking-wider block mb-1">Camera</span>
                                                    <p className="text-xs text-gray-800 dark:text-gray-200 font-medium leading-tight break-words">{scene.camera}</p>
                                                    {scene.technical?.cameraMoves && <span className="text-[10px] text-gray-500 dark:text-gray-400 block mt-1">{scene.technical.cameraMoves}</span>}
                                                </div>
                                                <div className="bg-white dark:bg-dark-900/80 p-3 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                                                    <span className="text-[9px] text-gray-400 uppercase font-black tracking-wider block mb-1">Style & Light</span>
                                                    <span className="text-xs text-gray-800 dark:text-gray-200 font-medium leading-tight break-words">{scene.lighting}</span>
                                                    {scene.style?.mood && <span className="text-[10px] text-gray-500 dark:text-gray-400 block mt-1">{scene.style.mood}</span>}
                                                </div>
                                                {/* Dominant Colors */}
                                                {scene.dominantColors && scene.dominantColors !== 'Standard palette' && (
                                                    <div className="bg-white dark:bg-dark-900/80 p-3 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                                                        <span className="text-[9px] text-gray-400 uppercase font-black tracking-wider block mb-1">Colors</span>
                                                        <span className="text-xs text-gray-800 dark:text-gray-200 font-medium leading-tight break-words">{scene.dominantColors}</span>
                                                    </div>
                                                )}
                                                {/* Audio Context */}
                                                {scene.audioContext && scene.audioContext !== 'Not analyzed' && (
                                                    <div className="bg-white dark:bg-dark-900/80 p-3 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                                                        <span className="text-[9px] text-gray-400 uppercase font-black tracking-wider block mb-1">Audio</span>
                                                        <span className="text-xs text-gray-800 dark:text-gray-200 font-medium leading-tight break-words">{scene.audioContext}</span>
                                                    </div>
                                                )}
                                                {scene.vfx && scene.vfx !== 'None' && (
                                                    <div className="bg-white dark:bg-dark-900/80 p-3 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                                                        <span className="text-[9px] text-gray-400 uppercase font-black tracking-wider block mb-1">VFX</span>
                                                        <span className="text-xs text-gray-800 dark:text-gray-200 font-medium leading-tight break-words">{scene.vfx}</span>
                                                    </div>
                                                )}
                                                {/* Text Content */}
                                                {scene.textContent && scene.textContent !== 'None' && (
                                                    <div className="bg-white dark:bg-dark-900/80 p-3 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                                                        <span className="text-[9px] text-gray-400 uppercase font-black tracking-wider block mb-1">Text</span>
                                                        <span className="text-xs text-gray-800 dark:text-gray-200 font-medium leading-tight break-words">{scene.textContent}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Collapsible JSON Block for this Scene */}
                                    <details className="mt-4 group/json">
                                        <summary className="cursor-pointer flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 hover:text-brand-600 dark:hover:text-brand-400 transition-colors select-none">
                                            <svg className="w-3 h-3 transition-transform group-open/json:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                            </svg>
                                            View Scene JSON Block
                                        </summary>
                                        <div className="mt-3 relative">
                                            <div className="absolute top-2 right-2 z-10 flex gap-1">
                                                <button
                                                    onClick={() => {
                                                        const { imagePrompt, ...sceneWithoutImagePrompt } = scene;
                                                        navigator.clipboard.writeText(JSON.stringify(sceneWithoutImagePrompt, null, 2));
                                                    }}
                                                    className="text-[9px] font-bold uppercase px-2 py-1 bg-brand-500/20 text-brand-600 dark:text-brand-400 rounded hover:bg-brand-500/30 transition-colors"
                                                >
                                                    Copy JSON
                                                </button>
                                            </div>
                                            <pre className="bg-[#0d1117] text-gray-300 p-4 rounded-lg text-xs font-mono overflow-x-auto overflow-y-auto border border-gray-700" style={{ maxHeight: 'none' }}>
                                                {(() => {
                                                    const { imagePrompt, ...sceneWithoutImagePrompt } = scene;
                                                    return JSON.stringify(sceneWithoutImagePrompt, null, 2);
                                                })()}
                                            </pre>
                                        </div>
                                    </details>
                                </div>
                            ))}
                        </div>
                        {(!result.scenes || result.scenes.length === 0) && (<p className="text-gray-500 text-sm italic text-center py-4">No scenes detected.</p>)}
                    </div>

                    {/* === IMAGE PROMPTS SECTION (Separate from Scene Breakdown) === */}
                    {result.scenes && result.scenes.filter((s: any) => s.imagePrompt?.fullPrompt).length > 0 && (
                        <div className="bg-white dark:bg-dark-800 border border-gray-200 dark:border-gray-800 rounded-xl p-6 shadow-lg transition-colors duration-300">
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                                <svg className="w-5 h-5 text-teal-600 dark:text-teal-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                Image Generation Prompts
                                <span className="bg-teal-600 text-white text-xs font-bold px-2 py-0.5 rounded-full ml-2">
                                    {result.scenes.filter((s: any) => s.imagePrompt?.fullPrompt).length} prompts
                                </span>
                            </h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Ready-to-use prompts for AI image generators like Midjourney, DALL-E, and Stable Diffusion.</p>

                            <div className="space-y-4">
                                {result.scenes.filter((s: any) => s.imagePrompt?.fullPrompt).map((scene: any, idx: number) => (
                                    <div key={idx} className="bg-gradient-to-r from-teal-50 to-cyan-50 dark:from-teal-900/20 dark:to-cyan-900/20 rounded-xl border border-teal-200/50 dark:border-teal-800/30 overflow-hidden">
                                        {/* Scene Header */}
                                        <div className="flex items-center justify-between px-4 py-3 bg-teal-100/50 dark:bg-teal-800/20 border-b border-teal-200/50 dark:border-teal-800/30">
                                            <div className="flex items-center gap-3">
                                                <span className="bg-teal-600 text-white px-2.5 py-1 rounded-lg text-xs font-bold">
                                                    SCENE {scene.id}
                                                </span>
                                                <span className="text-sm text-gray-600 dark:text-gray-300 font-mono">
                                                    {scene.start} → {scene.end}
                                                </span>
                                            </div>
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => navigator.clipboard.writeText(scene.imagePrompt.fullPrompt)}
                                                    className="flex items-center gap-1.5 px-3 py-1.5 bg-teal-600 hover:bg-teal-500 text-white rounded-lg text-xs font-semibold transition-all"
                                                >
                                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                                                    </svg>
                                                    Copy Text
                                                </button>
                                                <button
                                                    onClick={() => navigator.clipboard.writeText(JSON.stringify(scene.imagePrompt, null, 2))}
                                                    className="flex items-center gap-1.5 px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs font-semibold transition-all"
                                                >
                                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                                    </svg>
                                                    Copy JSON
                                                </button>
                                            </div>
                                        </div>

                                        {/* Full Prompt */}
                                        <div className="p-4">
                                            <div className="bg-white dark:bg-gray-900 rounded-lg p-3 border border-teal-200 dark:border-teal-800/50 mb-3">
                                                <span className="text-[10px] font-bold text-teal-600 dark:text-teal-400 uppercase tracking-wider block mb-2">Full Prompt</span>
                                                <p className="text-sm text-gray-800 dark:text-gray-200 leading-relaxed break-words">
                                                    {scene.imagePrompt.fullPrompt}
                                                </p>
                                            </div>

                                            {/* Structured Fields Grid */}
                                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 text-xs mb-3">
                                                {scene.imagePrompt.subject && (
                                                    <div className="bg-white/80 dark:bg-gray-800/50 p-2 rounded border border-gray-200 dark:border-gray-700">
                                                        <span className="font-bold text-teal-600 dark:text-teal-400 uppercase block mb-0.5 text-[10px]">Subject</span>
                                                        <span className="text-gray-700 dark:text-gray-300">{scene.imagePrompt.subject}</span>
                                                    </div>
                                                )}
                                                {scene.imagePrompt.subjectAppearance && (
                                                    <div className="bg-white/80 dark:bg-gray-800/50 p-2 rounded border border-gray-200 dark:border-gray-700">
                                                        <span className="font-bold text-teal-600 dark:text-teal-400 uppercase block mb-0.5 text-[10px]">Appearance</span>
                                                        <span className="text-gray-700 dark:text-gray-300">{scene.imagePrompt.subjectAppearance}</span>
                                                    </div>
                                                )}
                                                {scene.imagePrompt.clothing && (
                                                    <div className="bg-white/80 dark:bg-gray-800/50 p-2 rounded border border-gray-200 dark:border-gray-700">
                                                        <span className="font-bold text-teal-600 dark:text-teal-400 uppercase block mb-0.5 text-[10px]">Clothing</span>
                                                        <span className="text-gray-700 dark:text-gray-300">{scene.imagePrompt.clothing}</span>
                                                    </div>
                                                )}
                                                {scene.imagePrompt.setting && (
                                                    <div className="bg-white/80 dark:bg-gray-800/50 p-2 rounded border border-gray-200 dark:border-gray-700">
                                                        <span className="font-bold text-teal-600 dark:text-teal-400 uppercase block mb-0.5 text-[10px]">Setting</span>
                                                        <span className="text-gray-700 dark:text-gray-300">{scene.imagePrompt.setting}</span>
                                                    </div>
                                                )}
                                                {scene.imagePrompt.environment && (
                                                    <div className="bg-white/80 dark:bg-gray-800/50 p-2 rounded border border-gray-200 dark:border-gray-700">
                                                        <span className="font-bold text-teal-600 dark:text-teal-400 uppercase block mb-0.5 text-[10px]">Environment</span>
                                                        <span className="text-gray-700 dark:text-gray-300">{scene.imagePrompt.environment}</span>
                                                    </div>
                                                )}
                                                {scene.imagePrompt.atmosphere && (
                                                    <div className="bg-white/80 dark:bg-gray-800/50 p-2 rounded border border-gray-200 dark:border-gray-700">
                                                        <span className="font-bold text-teal-600 dark:text-teal-400 uppercase block mb-0.5 text-[10px]">Atmosphere</span>
                                                        <span className="text-gray-700 dark:text-gray-300">{scene.imagePrompt.atmosphere}</span>
                                                    </div>
                                                )}
                                                {scene.imagePrompt.lightingType && (
                                                    <div className="bg-white/80 dark:bg-gray-800/50 p-2 rounded border border-gray-200 dark:border-gray-700">
                                                        <span className="font-bold text-teal-600 dark:text-teal-400 uppercase block mb-0.5 text-[10px]">Lighting</span>
                                                        <span className="text-gray-700 dark:text-gray-300">{scene.imagePrompt.lightingType}</span>
                                                    </div>
                                                )}
                                                {scene.imagePrompt.colorPalette && (
                                                    <div className="bg-white/80 dark:bg-gray-800/50 p-2 rounded border border-gray-200 dark:border-gray-700">
                                                        <span className="font-bold text-teal-600 dark:text-teal-400 uppercase block mb-0.5 text-[10px]">Colors</span>
                                                        <span className="text-gray-700 dark:text-gray-300">{scene.imagePrompt.colorPalette}</span>
                                                    </div>
                                                )}
                                                {scene.imagePrompt.colorGrading && (
                                                    <div className="bg-white/80 dark:bg-gray-800/50 p-2 rounded border border-gray-200 dark:border-gray-700">
                                                        <span className="font-bold text-teal-600 dark:text-teal-400 uppercase block mb-0.5 text-[10px]">Color Grade</span>
                                                        <span className="text-gray-700 dark:text-gray-300">{scene.imagePrompt.colorGrading}</span>
                                                    </div>
                                                )}
                                                {scene.imagePrompt.textures && (
                                                    <div className="bg-white/80 dark:bg-gray-800/50 p-2 rounded border border-gray-200 dark:border-gray-700">
                                                        <span className="font-bold text-teal-600 dark:text-teal-400 uppercase block mb-0.5 text-[10px]">Textures</span>
                                                        <span className="text-gray-700 dark:text-gray-300">{scene.imagePrompt.textures}</span>
                                                    </div>
                                                )}
                                                {scene.imagePrompt.cameraAngle && (
                                                    <div className="bg-white/80 dark:bg-gray-800/50 p-2 rounded border border-gray-200 dark:border-gray-700">
                                                        <span className="font-bold text-teal-600 dark:text-teal-400 uppercase block mb-0.5 text-[10px]">Camera Angle</span>
                                                        <span className="text-gray-700 dark:text-gray-300">{scene.imagePrompt.cameraAngle}</span>
                                                    </div>
                                                )}
                                                {scene.imagePrompt.shotType && (
                                                    <div className="bg-white/80 dark:bg-gray-800/50 p-2 rounded border border-gray-200 dark:border-gray-700">
                                                        <span className="font-bold text-teal-600 dark:text-teal-400 uppercase block mb-0.5 text-[10px]">Shot Type</span>
                                                        <span className="text-gray-700 dark:text-gray-300">{scene.imagePrompt.shotType}</span>
                                                    </div>
                                                )}
                                                {scene.imagePrompt.depthOfField && (
                                                    <div className="bg-white/80 dark:bg-gray-800/50 p-2 rounded border border-gray-200 dark:border-gray-700">
                                                        <span className="font-bold text-teal-600 dark:text-teal-400 uppercase block mb-0.5 text-[10px]">Depth of Field</span>
                                                        <span className="text-gray-700 dark:text-gray-300">{scene.imagePrompt.depthOfField}</span>
                                                    </div>
                                                )}
                                                {scene.imagePrompt.timeOfDay && (
                                                    <div className="bg-white/80 dark:bg-gray-800/50 p-2 rounded border border-gray-200 dark:border-gray-700">
                                                        <span className="font-bold text-teal-600 dark:text-teal-400 uppercase block mb-0.5 text-[10px]">Time of Day</span>
                                                        <span className="text-gray-700 dark:text-gray-300">{scene.imagePrompt.timeOfDay}</span>
                                                    </div>
                                                )}
                                                {scene.imagePrompt.mood && (
                                                    <div className="bg-white/80 dark:bg-gray-800/50 p-2 rounded border border-gray-200 dark:border-gray-700">
                                                        <span className="font-bold text-teal-600 dark:text-teal-400 uppercase block mb-0.5 text-[10px]">Mood</span>
                                                        <span className="text-gray-700 dark:text-gray-300">{scene.imagePrompt.mood}</span>
                                                    </div>
                                                )}
                                                {scene.imagePrompt.artStyle && (
                                                    <div className="bg-white/80 dark:bg-gray-800/50 p-2 rounded border border-gray-200 dark:border-gray-700">
                                                        <span className="font-bold text-teal-600 dark:text-teal-400 uppercase block mb-0.5 text-[10px]">Art Style</span>
                                                        <span className="text-gray-700 dark:text-gray-300">{scene.imagePrompt.artStyle}</span>
                                                    </div>
                                                )}
                                            </div>

                                            {/* SD Prompt (Stable Diffusion Format) */}
                                            {scene.imagePrompt.sdPrompt && (
                                                <div className="bg-cyan-50 dark:bg-cyan-900/20 p-2 rounded border border-cyan-200 dark:border-cyan-800/50 mb-3">
                                                    <div className="flex items-center justify-between mb-1">
                                                        <span className="text-[10px] font-bold text-cyan-600 dark:text-cyan-400 uppercase">Stable Diffusion Format</span>
                                                        <button
                                                            onClick={() => navigator.clipboard.writeText(scene.imagePrompt.sdPrompt)}
                                                            className="text-[9px] font-bold px-2 py-0.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded transition-colors"
                                                        >
                                                            Copy SD
                                                        </button>
                                                    </div>
                                                    <span className="text-xs text-cyan-700 dark:text-cyan-300 font-mono">{scene.imagePrompt.sdPrompt}</span>
                                                </div>
                                            )}

                                            {/* Negative Prompt */}
                                            {scene.imagePrompt.negativePrompt && (
                                                <div className="bg-red-50 dark:bg-red-900/20 p-2 rounded border border-red-200 dark:border-red-800/50">
                                                    <span className="text-[10px] font-bold text-red-500 dark:text-red-400 uppercase block mb-0.5">Negative Prompt</span>
                                                    <span className="text-xs text-red-700 dark:text-red-300">{scene.imagePrompt.negativePrompt}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};