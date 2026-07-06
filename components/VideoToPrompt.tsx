'use client';

import React, { useState, useEffect } from 'react';
import { analyzeVideo, analyzeUrl } from '@/services/api';
import { AnalysisResult as AnalysisResultType, Platform } from '@/types';
import { AnalysisResult } from '@/components/AnalysisResult';

type InputMode = 'FILE' | 'URL';
type GeminiModel = string;

// Model options with descriptions - ordered by generation (newest first)
const GEMINI_MODELS = [
    { id: 'gemini-3.1-pro-preview', name: 'Gemini 3.1 Pro', description: 'Most capable & intelligent', badge: 'NEWEST' },
    { id: 'gemini-3-flash-preview', name: 'Gemini 3 Flash', description: 'Fast & capable', badge: 'NEW' },
    { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro', description: 'Best reasoning & detail', badge: 'QUALITY' },
    { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', description: 'Balanced performance', badge: 'BALANCED' },
    { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash', description: 'Fast & cost-effective', badge: 'FAST' },
    { id: 'gemini-2.0-flash-lite', name: 'Gemini 2.0 Flash Lite', description: 'Fastest, lowest cost', badge: 'FASTEST' },
    { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro', description: 'Legacy pro model', badge: 'LEGACY' },
    { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash', description: 'Legacy fast model', badge: 'LEGACY' },
] as const;

interface VideoToPromptProps {
    onSaveToHistory?: (result: AnalysisResultType) => void;
}

export const VideoToPrompt: React.FC<VideoToPromptProps> = ({ onSaveToHistory }) => {
    const [inputMode, setInputMode] = useState<InputMode>('FILE');
    const [file, setFile] = useState<File | null>(null);
    const [url, setUrl] = useState('');
    const [platform, setPlatform] = useState<Platform>('General');
    const [geminiModel, setGeminiModel] = useState<GeminiModel>('gemini-3-flash-preview');
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [result, setResult] = useState<AnalysisResultType | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [dragActive, setDragActive] = useState(false);
    const [urlPreview, setUrlPreview] = useState<string | null>(null);

    // Progress State
    const [progressStatus, setProgressStatus] = useState<string>('');
    const [progressPercent, setProgressPercent] = useState<number>(0);
    const [progressStage, setProgressStage] = useState<number>(0);
    const [elapsedTime, setElapsedTime] = useState<number>(0);

    // Helper to extract YT ID for preview
    const getYouTubeId = (input: string) => {
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
        const match = input.match(regExp);
        const shortsExp = /youtube\.com\/shorts\/([a-zA-Z0-9_-]+)/;
        const shortsMatch = input.match(shortsExp);

        if (match && match[2].length === 11) return match[2];
        if (shortsMatch && shortsMatch[1]) return shortsMatch[1];
        return null;
    };

    useEffect(() => {
        if (inputMode === 'URL' && url) {
            const ytId = getYouTubeId(url);
            if (ytId) {
                setUrlPreview(`https://img.youtube.com/vi/${ytId}/hqdefault.jpg`);
            } else {
                setUrlPreview(null);
            }
        } else {
            setUrlPreview(null);
        }
    }, [url, inputMode]);

    // Progress stages for better UX
    const PROGRESS_STAGES = [
        { min: 0, max: 15, label: 'Preparing video upload...' },
        { min: 15, max: 35, label: 'Uploading to Google Cloud...' },
        { min: 35, max: 55, label: 'Processing video frames...' },
        { min: 55, max: 75, label: 'AI analyzing scenes...' },
        { min: 75, max: 90, label: 'Extracting detailed prompts...' },
        { min: 90, max: 99, label: 'Almost done, finalizing...' },
    ];

    // Elapsed time counter
    useEffect(() => {
        let interval: any;
        if (isAnalyzing) {
            interval = setInterval(() => {
                setElapsedTime(prev => prev + 1);
            }, 1000);
        } else {
            setElapsedTime(0);
        }
        return () => clearInterval(interval);
    }, [isAnalyzing]);

    // Smooth progress incrementer - never stalls, always moves (slowly)
    useEffect(() => {
        let interval: any;
        if (isAnalyzing && progressPercent < 99) {
            interval = setInterval(() => {
                setProgressPercent(prev => {
                    // Slower as we approach 99%, but never stops
                    const remaining = 99 - prev;
                    const increment = Math.max(0.05, remaining * 0.015); // Asymptotic approach
                    const newVal = Math.min(prev + increment, 99);

                    // Update stage based on progress
                    const stage = PROGRESS_STAGES.findIndex(s => newVal >= s.min && newVal < s.max);
                    if (stage !== -1 && stage !== progressStage) {
                        setProgressStage(stage);
                    }

                    return newVal;
                });
            }, 150);
        }
        return () => clearInterval(interval);
    }, [isAnalyzing, progressPercent, progressStage]);


    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (inputMode === 'FILE' && e.dataTransfer.files && e.dataTransfer.files[0]) {
            validateAndSetFile(e.dataTransfer.files[0]);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            validateAndSetFile(e.target.files[0]);
        }
    };

    const validateAndSetFile = (selectedFile: File) => {
        // 1024MB limit check (as per request specs, though inline is limited to 20MB in code, larger uses upload)
        if (selectedFile.size > 1024 * 1024 * 1024) {
            setError("File size exceeds 1GB limit.");
            return;
        }
        setFile(selectedFile);
        setError(null);
        setResult(null);
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
    };

    const handleProgress = (msg: string) => {
        setProgressStatus(msg);
        // Boost percentage based on actual backend stages
        if (msg.includes("Uploading")) {
            setProgressPercent(prev => Math.max(prev, 20));
            setProgressStage(1);
        }
        if (msg.includes("Processing") || msg.includes("Google Cloud")) {
            setProgressPercent(prev => Math.max(prev, 45));
            setProgressStage(2);
        }
        if (msg.includes("Analyzing")) {
            setProgressPercent(prev => Math.max(prev, 65));
            setProgressStage(3);
        }
        if (msg.includes("Finalizing")) {
            setProgressPercent(100);
            setProgressStage(5);
        }
    };

    const handleAnalyze = async () => {
        if (inputMode === 'FILE' && !file) return;
        if (inputMode === 'URL' && !url) return;

        setIsAnalyzing(true);
        setError(null);
        setProgressStatus("Initializing...");
        setProgressPercent(0);

        try {
            let data: AnalysisResultType;
            if (inputMode === 'FILE' && file) {
                data = await analyzeVideo(file, platform, handleProgress, geminiModel);
            } else {
                data = await analyzeUrl(url, platform, handleProgress, geminiModel);
            }
            setResult(data);
            if (onSaveToHistory) onSaveToHistory(data);
        } catch (err: any) {
            setError(err.message || "Failed to analyze video.");
        } finally {
            setIsAnalyzing(false);
        }
    };

    return (
        <div className="space-y-8 animate-fade-in pb-20">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-lg dark:shadow-slate-900/50 transition-all duration-300">
                <h2 className="text-xl sm:text-2xl font-bold mb-6 text-slate-900 dark:text-white flex items-center">
                    <span className="bg-blue-50 dark:bg-indigo-500/10 text-blue-600 dark:text-indigo-400 p-2 rounded-xl mr-3">
                        <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                    </span>
                    Video Analysis
                </h2>

                {/* Tabs */}
                <div className="flex space-x-1 mb-6 border-b border-slate-200 dark:border-slate-800 pb-2">
                    <button
                        onClick={() => { setInputMode('FILE'); setError(null); }}
                        className={`px-4 py-2 text-sm font-medium transition-all duration-200 rounded-lg relative ${inputMode === 'FILE' ? 'text-blue-600 dark:text-indigo-400 bg-blue-50 dark:bg-indigo-500/10' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                    >
                        Upload File
                    </button>
                    <button
                        onClick={() => { setInputMode('URL'); setError(null); }}
                        className={`px-4 py-2 text-sm font-medium transition-all duration-200 rounded-lg relative ${inputMode === 'URL' ? 'text-blue-600 dark:text-indigo-400 bg-blue-50 dark:bg-indigo-500/10' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                    >
                        Paste URL (YouTube / Shorts)
                    </button>
                </div>

                <div className="grid md:grid-cols-3 gap-6 mb-6">
                    <div className="md:col-span-2">
                        {inputMode === 'FILE' ? (
                            <div
                                className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 h-full flex flex-col justify-center items-center overflow-hidden ${dragActive
                                    ? 'border-blue-500 dark:border-indigo-500 bg-blue-50 dark:bg-indigo-500/10'
                                    : 'border-slate-300 dark:border-slate-700 hover:border-blue-400 dark:hover:border-indigo-500/50 bg-slate-50 dark:bg-slate-800/50 hover:bg-blue-50/50 dark:hover:bg-slate-800'
                                    } ${file ? 'bg-emerald-50 dark:bg-emerald-500/5 border-emerald-400 dark:border-emerald-500/50 border-solid' : ''} ${isAnalyzing ? 'upload-zone-active' : ''}`}
                                onDragEnter={handleDrag}
                                onDragLeave={handleDrag}
                                onDragOver={handleDrag}
                                onDrop={handleDrop}
                            >
                                <input
                                    type="file"
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                    onChange={handleChange}
                                    accept="video/*"
                                />

                                {file ? (
                                    <div className="space-y-4 w-full overflow-hidden" style={{ maxWidth: 'calc(100% - 1rem)' }}>
                                        <div className="w-12 h-12 mx-auto bg-green-500/20 text-green-600 dark:text-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                        </div>
                                        <div className="w-full overflow-hidden px-2">
                                            <p
                                                className="text-lg font-medium text-gray-900 dark:text-white text-center overflow-hidden text-ellipsis"
                                                style={{
                                                    display: '-webkit-box',
                                                    WebkitLineClamp: 2,
                                                    WebkitBoxOrient: 'vertical',
                                                    wordBreak: 'break-all'
                                                }}
                                                title={file.name}
                                            >
                                                {file.name}
                                            </p>
                                            <p className="text-sm text-gray-500 dark:text-gray-400 text-center mt-1">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                                        </div>
                                        <button onClick={(e) => { e.preventDefault(); setFile(null); setResult(null); }} className="text-sm text-red-500 dark:text-red-400 hover:text-red-600 dark:hover:text-red-300 z-10 relative font-medium">Change Video</button>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        <div className="w-12 h-12 mx-auto bg-gray-200 dark:bg-gray-800 text-gray-500 dark:text-gray-400 rounded-full flex items-center justify-center">
                                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
                                        </div>
                                        <div>
                                            <p className="text-base font-medium text-gray-900 dark:text-white">Drag & drop video</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">MP4, MOV, AVI, WMV up to 1GB</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="h-full flex flex-col gap-4">
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <span className="text-gray-400 dark:text-gray-500">
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>
                                        </span>
                                    </div>
                                    <input
                                        type="text"
                                        value={url}
                                        onChange={(e) => setUrl(e.target.value)}
                                        placeholder="Paste YouTube link or direct video URL..."
                                        className="w-full pl-10 bg-gray-50 dark:bg-dark-900 border border-gray-300 dark:border-gray-700 rounded-xl p-4 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all placeholder-gray-400 dark:placeholder-gray-500"
                                    />
                                </div>
                                {urlPreview && (
                                    <div className="flex-1 bg-black rounded-xl overflow-hidden relative group border border-gray-200 dark:border-gray-800">
                                        <img src={urlPreview} alt="Video Preview" className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <div className="bg-red-600 rounded-full p-3 shadow-lg">
                                                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                                            </div>
                                        </div>
                                    </div>
                                )}
                                {!urlPreview && (
                                    <div className="flex-1 bg-gray-50 dark:bg-dark-900/50 rounded-xl border border-gray-200 dark:border-gray-800 flex items-center justify-center text-gray-400 dark:text-gray-600 text-sm italic">
                                        Preview will appear here
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="md:col-span-1 space-y-4">
                        <div className="bg-gray-50 dark:bg-dark-900/50 p-4 rounded-xl border border-gray-200 dark:border-gray-700/50 transition-colors">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Target Platform</label>
                            <select
                                value={platform}
                                onChange={(e) => setPlatform(e.target.value as Platform)}
                                className="w-full bg-white dark:bg-dark-800 border border-gray-300 dark:border-gray-700 rounded-lg p-2.5 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all"
                            >
                                <option value="General">General Use</option>
                                <option value="Veo">Google Veo</option>
                                <option value="Sora">OpenAI Sora</option>
                                <option value="Kling">Kling AI</option>
                                <option value="Midjourney">Midjourney</option>
                                <option value="Stable Diffusion">Stable Diffusion</option>
                                <option value="FLUX">FLUX</option>
                                <option value="Runway">Runway Gen-2</option>
                                <option value="Pika">Pika Labs</option>
                                <option value="YouTube Shorts">YouTube Shorts</option>
                            </select>
                            <p className="text-xs text-gray-500 mt-2">
                                Optimizes the prompt structure for specific AI video generation tools.
                            </p>
                        </div>

                        {/* Gemini Model Selector */}
                        <div className="bg-gradient-to-br from-blue-50 to-sky-50 dark:from-blue-900/20 dark:to-sky-900/20 p-4 rounded-xl border border-blue-200 dark:border-blue-700/50 transition-colors">
                            <label className="block text-sm font-medium text-blue-700 dark:text-blue-300 mb-2 flex items-center gap-2">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
                                AI Model
                            </label>
                            <div className={`space-y-2 ${isAnalyzing ? 'opacity-50 pointer-events-none' : ''}`}>
                                {GEMINI_MODELS.map((model) => (
                                    <button
                                        key={model.id}
                                        onClick={() => setGeminiModel(model.id)}
                                        disabled={isAnalyzing}
                                        className={`w-full p-3 rounded-lg text-left transition-all flex items-center justify-between ${geminiModel === model.id
                                            ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/25'
                                            : 'bg-white dark:bg-dark-800 text-gray-700 dark:text-gray-300 hover:bg-blue-100 dark:hover:bg-blue-900/30 border border-gray-200 dark:border-gray-700'
                                            } ${isAnalyzing ? 'cursor-not-allowed' : ''}`}
                                    >
                                        <div>
                                            <div className="font-medium text-sm">{model.name}</div>
                                            <div className={`text-xs ${geminiModel === model.id ? 'text-blue-200' : 'text-gray-500'}`}>{model.description}</div>
                                        </div>
                                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded ${geminiModel === model.id ? 'bg-white/20 text-white' :
                                            model.badge === 'NEWEST' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' :
                                                model.badge === 'NEW' ? 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400' :
                                                    model.badge === 'FASTEST' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
                                                        model.badge === 'FAST' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                                                            model.badge === 'LEGACY' ? 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400' :
                                                                model.badge === 'BALANCED' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                                                                    model.badge === 'QUALITY' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' :
                                                                        'bg-gray-100 text-gray-600'
                                            }`}>
                                            {model.badge}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <button
                            onClick={handleAnalyze}
                            disabled={(inputMode === 'FILE' && !file) || (inputMode === 'URL' && !url) || isAnalyzing}
                            className={`w-full py-3.5 rounded-xl font-semibold transition-all shadow-lg flex items-center justify-center gap-2 ${((inputMode === 'FILE' && !file) || (inputMode === 'URL' && !url) || isAnalyzing) ? 'bg-gray-300 dark:bg-gray-800 text-gray-500 dark:text-gray-500 cursor-not-allowed' : 'bg-brand-600 hover:bg-brand-500 text-white shadow-brand-500/25'}`}
                        >
                            {isAnalyzing ? (
                                <>
                                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Analyzing...
                                </>
                            ) : (
                                <>
                                    {result ? (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357-2H15" /></svg>
                                    ) : (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
                                    )}
                                    {result ? 'Re-analyze Video' : 'Get Prompt'}
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {/* Enhanced Progress Bar with Stages */}
                {isAnalyzing && (
                    <div className="mt-8 max-w-2xl mx-auto space-y-4 animate-fade-in relative z-10">
                        {/* Glassmorphism Container */}
                        <div className="bg-white/60 dark:bg-black/40 backdrop-blur-md border border-white/50 dark:border-white/10 p-6 rounded-2xl shadow-xl overflow-hidden relative">
                            {/* Animated Background */}
                            <div className="absolute inset-0 bg-gradient-to-br from-brand-500/5 via-transparent to-blue-500/5 animate-pulse"></div>

                            {/* Header with Status and Time */}
                            <div className="flex justify-between items-start mb-4 relative z-10">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="text-lg font-bold text-gray-800 dark:text-white">
                                            {PROGRESS_STAGES[progressStage]?.label || progressStatus || 'Initializing...'}
                                        </span>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-3xl font-black text-brand-600 dark:text-brand-400 tabular-nums">
                                        {Math.round(progressPercent)}%
                                    </div>
                                    <div className="text-xs text-gray-400 dark:text-gray-500 font-medium">
                                        ⏱ {formatTime(elapsedTime)}
                                    </div>
                                </div>
                            </div>

                            {/* Progress Track */}
                            <div className="h-3 w-full bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden relative">
                                <div
                                    className="h-full bg-gradient-to-r from-brand-500 via-blue-500 to-brand-500 bg-[length:200%_100%] animate-shimmer transition-all duration-500 ease-out rounded-full relative"
                                    style={{ width: `${progressPercent}%` }}
                                >
                                    <div className="absolute inset-0 bg-white/30 skew-x-12 -translate-x-full animate-[shimmer_1.5s_infinite]"></div>
                                </div>
                            </div>

                            {/* Helpful Tips */}
                            <div className="mt-4 relative z-10">
                                <p className="text-xs text-gray-500 dark:text-gray-400 text-center italic">
                                    {progressPercent < 30 && "Larger videos provide more detailed scene breakdowns"}
                                    {progressPercent >= 30 && progressPercent < 60 && "AI is examining every frame for visual details"}
                                    {progressPercent >= 60 && progressPercent < 85 && "Extracting camera movements, lighting, and compositions"}
                                    {progressPercent >= 85 && progressPercent < 99 && "Generating detailed prompts for each scene..."}
                                    {progressPercent >= 99 && "Almost there! Preparing your results..."}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Enhanced Error Display with Suggestions */}
                {error && (
                    <div className="mt-8 animate-fade-in">
                        <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-900/50 rounded-xl p-5 shadow-sm">
                            <div className="flex items-start gap-4">
                                <div className="flex-shrink-0 bg-red-100 dark:bg-red-900/30 p-2 rounded-lg">
                                    <svg className="w-6 h-6 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                                </div>
                                <div className="flex-1">
                                    <h3 className="text-lg font-semibold text-red-800 dark:text-red-300 mb-1">Analysis Failed</h3>
                                    <p className="text-red-700 dark:text-red-400 text-sm mb-4">{error}</p>

                                    <div className="bg-white/50 dark:bg-black/20 rounded-lg p-3">
                                        <p className="text-xs font-bold text-red-800 dark:text-red-300 uppercase tracking-wide mb-2">Suggested Actions:</p>
                                        <ul className="text-sm text-red-700 dark:text-red-400 space-y-1.5 list-disc list-inside">
                                            <li>Check your internet connection and retry.</li>
                                            <li>Try a shorter video clip (processing large files may time out).</li>
                                            <li>Ensure the video format is supported (MP4, MOV, AVI).</li>
                                            <li>If the service is busy, wait a moment and try again.</li>
                                        </ul>
                                    </div>
                                </div>
                                <button
                                    onClick={() => { setError(null); handleAnalyze(); }}
                                    className="bg-red-100 dark:bg-red-900/30 hover:bg-red-200 dark:hover:bg-red-900/50 text-red-700 dark:text-red-300 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                                >
                                    Retry
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Results Section */}
            {result && <AnalysisResult result={result} onSaveEditedResult={onSaveToHistory} />}
        </div>
    );
};