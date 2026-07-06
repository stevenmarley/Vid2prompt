'use client';

import React, { useState, useEffect } from 'react';
import { PromptTemplate, Platform, AnalysisResult } from '@/types';

const TEMPLATE_STORAGE_KEY = 'v2p_prompt_templates';

interface PromptTemplatesProps {
    analysisResult: AnalysisResult;
    platform: Platform;
    onApplyTemplate: (generatedPrompt: string) => void;
}

// Default template placeholders
const PLACEHOLDERS: Record<string, (result: AnalysisResult) => string> = {
    '{{description}}': (r) => r.description || '',
    '{{duration}}': (r) => r.duration || '',
    '{{prompt}}': (r) => r.generation?.prompt || '',
    '{{style.mood}}': (r) => r.style?.mood || '',
    '{{style.lighting}}': (r) => r.style?.lighting || '',
    '{{style.colorGrade}}': (r) => r.style?.colorGrade || '',
    '{{style.aesthetic}}': (r) => r.style?.aesthetic || '',
    '{{technical.cameraMoves}}': (r) => r.technical?.cameraMoves || '',
    '{{technical.framing}}': (r) => r.technical?.framing || '',
    '{{technical.lens}}': (r) => r.technical?.lens || '',
    '{{content.actions}}': (r) => {
        const actions = r.content?.actions;
        if (!actions) return '';
        if (typeof actions === 'string') return actions;
        return actions.primary_action || '';
    },
    '{{content.characters}}': (r) => {
        const chars = r.content?.characters;
        if (!chars) return '';
        if (typeof chars === 'string') return chars;
        if (Array.isArray(chars)) return chars.join(', ');
        return '';
    },
    '{{audio.musicMood}}': (r) => r.audio?.musicMood || '',
    '{{negativePrompts}}': (r) => r.generation?.negativePrompts || '',
};

const DEFAULT_TEMPLATES: Omit<PromptTemplate, 'id' | 'createdAt'>[] = [
    {
        name: 'Midjourney Style',
        template: '{{description}}, {{style.mood}} mood, {{style.lighting}} lighting, {{style.colorGrade}} color grade, {{technical.framing}}, cinematic --ar 16:9 --v 6.0',
        platform: 'Midjourney'
    },
    {
        name: 'Detailed Cinematic',
        template: '{{description}}. The scene has {{style.lighting}} with a {{style.mood}} atmosphere. Camera: {{technical.cameraMoves}}, {{technical.framing}} framing, {{technical.lens}} lens. {{content.actions}}. Style: {{style.aesthetic}}, {{style.colorGrade}}.',
        platform: 'General'
    },
    {
        name: 'Veo/Sora Narrative',
        template: 'A {{duration}} video showing {{description}}. {{content.characters}} {{content.actions}}. The visual style is {{style.aesthetic}} with {{style.lighting}} and {{style.colorGrade}} color grading. Camera movement: {{technical.cameraMoves}}. The mood is {{style.mood}}.',
        platform: 'Veo'
    }
];

export const PromptTemplates: React.FC<PromptTemplatesProps> = ({
    analysisResult,
    platform,
    onApplyTemplate
}) => {
    const [templates, setTemplates] = useState<PromptTemplate[]>([]);
    const [isCreating, setIsCreating] = useState(false);
    const [newName, setNewName] = useState('');
    const [newTemplate, setNewTemplate] = useState('');
    const [showHelp, setShowHelp] = useState(false);

    // Load templates from localStorage
    useEffect(() => {
        const saved = localStorage.getItem(TEMPLATE_STORAGE_KEY);
        if (saved) {
            setTemplates(JSON.parse(saved));
        }
    }, []);

    // Save templates to localStorage
    const saveTemplates = (updated: PromptTemplate[]) => {
        setTemplates(updated);
        localStorage.setItem(TEMPLATE_STORAGE_KEY, JSON.stringify(updated));
    };

    // Apply placeholders to template
    const applyTemplate = (template: string): string => {
        let result = template;
        for (const [placeholder, getter] of Object.entries(PLACEHOLDERS)) {
            result = result.replace(new RegExp(placeholder.replace(/[{}]/g, '\\$&'), 'g'), getter(analysisResult));
        }
        return result;
    };

    const handleApply = (template: PromptTemplate) => {
        const generated = applyTemplate(template.template);
        onApplyTemplate(generated);
    };

    const handleCreate = () => {
        if (!newName.trim() || !newTemplate.trim()) return;

        const template: PromptTemplate = {
            id: crypto.randomUUID(),
            name: newName.trim(),
            template: newTemplate.trim(),
            platform: platform,
            createdAt: Date.now()
        };

        saveTemplates([...templates, template]);
        setNewName('');
        setNewTemplate('');
        setIsCreating(false);
    };

    const handleDelete = (id: string) => {
        if (confirm('Delete this template?')) {
            saveTemplates(templates.filter(t => t.id !== id));
        }
    };

    return (
        <div className="space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6z" />
                    </svg>
                    Custom Templates
                </h3>
                <button
                    onClick={() => setIsCreating(!isCreating)}
                    className="text-xs px-3 py-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/20 transition-colors font-medium"
                >
                    {isCreating ? 'Cancel' : '+ New Template'}
                </button>
            </div>

            {/* Create New Template */}
            {isCreating && (
                <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3">
                    <input
                        type="text"
                        placeholder="Template name..."
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                    <textarea
                        placeholder="Template with placeholders, e.g., {{description}}, {{style.mood}}..."
                        value={newTemplate}
                        onChange={(e) => setNewTemplate(e.target.value)}
                        rows={3}
                        className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 focus:ring-2 focus:ring-indigo-500 outline-none font-mono"
                    />
                    <div className="flex items-center justify-between">
                        <button
                            onClick={() => setShowHelp(!showHelp)}
                            className="text-xs text-slate-500 hover:text-indigo-500 transition-colors"
                        >
                            {showHelp ? 'Hide placeholders' : 'Show available placeholders'}
                        </button>
                        <button
                            onClick={handleCreate}
                            disabled={!newName.trim() || !newTemplate.trim()}
                            className="px-4 py-2 text-sm font-medium rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            Save Template
                        </button>
                    </div>
                    {showHelp && (
                        <div className="p-3 rounded-lg bg-slate-200/50 dark:bg-slate-900/50 text-xs font-mono text-slate-600 dark:text-slate-400 space-y-1">
                            <p className="font-semibold mb-2">Available placeholders:</p>
                            {Object.keys(PLACEHOLDERS).map(p => (
                                <span key={p} className="inline-block mr-2 mb-1 px-2 py-0.5 rounded bg-slate-300 dark:bg-slate-700">{p}</span>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Default Templates */}
            <div className="space-y-2">
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Quick Templates</p>
                <div className="grid gap-2">
                    {DEFAULT_TEMPLATES.map((t, i) => (
                        <button
                            key={i}
                            onClick={() => onApplyTemplate(applyTemplate(t.template))}
                            className="text-left p-3 rounded-lg bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-700 hover:border-indigo-500/50 transition-all group"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{t.name}</span>
                                <span className="text-xs px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400">{t.platform}</span>
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">{t.template}</p>
                        </button>
                    ))}
                </div>
            </div>

            {/* Custom Templates */}
            {templates.length > 0 && (
                <div className="space-y-2">
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Your Templates</p>
                    <div className="grid gap-2">
                        {templates.map((t) => (
                            <div
                                key={t.id}
                                className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-700 hover:border-indigo-500/50 transition-all group"
                            >
                                <div className="flex items-center justify-between">
                                    <button
                                        onClick={() => handleApply(t)}
                                        className="text-left flex-1"
                                    >
                                        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{t.name}</span>
                                    </button>
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400">{t.platform}</span>
                                        <button
                                            onClick={() => handleDelete(t.id)}
                                            className="p-1 text-slate-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">{t.template}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};
