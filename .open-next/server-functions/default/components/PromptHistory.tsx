'use client';

import React, { useState, useMemo, useRef } from 'react';
import { HistoryItem, AnalysisResult as AnalysisResultType } from '@/types';
import { AnalysisResult } from '@/components/AnalysisResult';

type SortOption = 'newest' | 'oldest' | 'alphabetical' | 'favorites';
type FilterType = 'all' | 'youtube' | 'file' | 'favorites';

interface PromptHistoryProps {
  history: HistoryItem[];
  onClear: () => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, updates: Partial<HistoryItem>) => void;
  onSaveToHistory: (result: AnalysisResultType) => void;
  onImport: (items: HistoryItem[]) => void;
}

// Predefined tag colors
const TAG_COLORS = [
  'bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-pink-500',
  'bg-orange-500', 'bg-teal-500', 'bg-red-500', 'bg-indigo-500'
];

export const PromptHistory: React.FC<PromptHistoryProps> = ({
  history,
  onClear,
  onDelete,
  onUpdate,
  onSaveToHistory,
  onImport
}) => {
  const [selectedItem, setSelectedItem] = useState<HistoryItem | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [sortOption, setSortOption] = useState<SortOption>('newest');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [compareMode, setCompareMode] = useState(false);
  const [compareItems, setCompareItems] = useState<HistoryItem[]>([]);
  const [tagInput, setTagInput] = useState<{ id: string, value: string } | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const tagInputRef = useRef<HTMLInputElement>(null);

  const formatDate = (timestamp: number) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(timestamp));
  };

  // Get platform from result
  const getPlatform = (result: AnalysisResultType) => {
    return result.generation?.platform || 'General';
  };

  // Filtered, searched, and sorted history
  const processedHistory = useMemo(() => {
    let items = [...history];

    // Filter
    if (filterType === 'youtube') {
      items = items.filter(item => item.result.sourceType === 'youtube');
    } else if (filterType === 'file') {
      items = items.filter(item => item.result.sourceType !== 'youtube');
    } else if (filterType === 'favorites') {
      items = items.filter(item => item.favorite);
    }

    // Search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      items = items.filter(item => {
        const title = (item.result.title || '').toLowerCase();
        const description = (item.result.description || '').toLowerCase();
        const tags = (item.tags || []).join(' ').toLowerCase();
        return title.includes(query) || description.includes(query) || tags.includes(query);
      });
    }

    // Sort
    switch (sortOption) {
      case 'oldest':
        items.sort((a, b) => a.timestamp - b.timestamp);
        break;
      case 'alphabetical':
        items.sort((a, b) => (a.result.title || '').localeCompare(b.result.title || ''));
        break;
      case 'favorites':
        items.sort((a, b) => (b.favorite ? 1 : 0) - (a.favorite ? 1 : 0));
        break;
      default: // newest
        items.sort((a, b) => b.timestamp - a.timestamp);
    }

    return items;
  }, [history, filterType, searchQuery, sortOption]);

  // Toggle favorite
  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const item = history.find(h => h.id === id);
    if (item) {
      onUpdate(id, { favorite: !item.favorite });
    }
  };

  // Quick copy prompt
  const handleQuickCopy = (item: HistoryItem, e: React.MouseEvent) => {
    e.stopPropagation();
    const prompt = item.result.generation?.prompt || item.result.description;
    navigator.clipboard.writeText(prompt);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Delete single item
  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Delete this analysis from history?')) {
      onDelete(id);
    }
  };

  // Compare mode toggle
  const toggleCompareItem = (item: HistoryItem, e: React.MouseEvent) => {
    e.stopPropagation();
    if (compareItems.find(c => c.id === item.id)) {
      setCompareItems(prev => prev.filter(c => c.id !== item.id));
    } else if (compareItems.length < 2) {
      setCompareItems(prev => [...prev, item]);
    }
  };

  // Add tag
  const addTag = (id: string, tag: string) => {
    const item = history.find(h => h.id === id);
    if (item && tag.trim()) {
      const newTags = [...(item.tags || []), tag.trim()];
      onUpdate(id, { tags: [...new Set(newTags)] }); // Unique tags
    }
    setTagInput(null);
  };

  // Remove tag
  const removeTag = (id: string, tagToRemove: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const item = history.find(h => h.id === id);
    if (item) {
      onUpdate(id, { tags: (item.tags || []).filter(t => t !== tagToRemove) });
    }
  };

  // Export history as JSON
  const handleExport = () => {
    const dataStr = JSON.stringify(history, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `video2prompt-history-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Import history from JSON
  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const imported = JSON.parse(e.target?.result as string);
        if (Array.isArray(imported)) {
          onImport(imported);
          alert(`Successfully imported ${imported.length} items!`);
        } else {
          alert('Invalid file format.');
        }
      } catch (err) {
        alert('Failed to parse the file.');
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  // Compare View
  if (compareMode && compareItems.length === 2) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between bg-white dark:bg-dark-800 p-4 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
          <button
            onClick={() => { setCompareMode(false); setCompareItems([]); }}
            className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-brand-500 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            Exit Compare Mode
          </button>
          <span className="text-sm font-bold text-purple-600 dark:text-purple-400">Comparing 2 Analyses</span>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          {compareItems.map((item, idx) => (
            <div key={item.id} className="bg-white dark:bg-dark-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold uppercase text-gray-400">Analysis {idx + 1}</span>
                <span className="text-xs text-gray-400">{formatDate(item.timestamp)}</span>
              </div>
              <h3 className="font-bold text-gray-900 dark:text-white mb-2">{item.result.title || 'Untitled'}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 line-clamp-3">{item.result.description}</p>
              <div className="bg-gray-50 dark:bg-dark-900 p-3 rounded-lg text-xs font-mono text-gray-600 dark:text-gray-300 max-h-60 overflow-y-auto">
                {item.result.generation?.prompt}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Detail View
  if (selectedItem) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between bg-white dark:bg-dark-800 p-4 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
          <button
            onClick={() => setSelectedItem(null)}
            className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-brand-500 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            Back to History
          </button>
          <div className="text-xs text-gray-400 font-mono">
            Analyzed on {formatDate(selectedItem.timestamp)}
          </div>
        </div>
        <AnalysisResult result={selectedItem.result} onSaveEditedResult={onSaveToHistory} />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Prompt History</h2>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Review, compare, and manage your analyses.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {/* Compare Mode Toggle */}
          {history.length >= 2 && (
            <button
              onClick={() => { setCompareMode(!compareMode); setCompareItems([]); }}
              className={`text-sm font-medium flex items-center gap-1.5 px-3 py-2 rounded-lg border transition-all ${compareMode
                  ? 'bg-purple-600 text-white border-purple-600'
                  : 'text-purple-500 border-purple-500/30 hover:bg-purple-500/10'
                }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" /></svg>
              {compareMode ? 'Cancel Compare' : 'Compare'}
            </button>
          )}

          {/* Import */}
          <label className="cursor-pointer text-sm font-medium text-brand-500 hover:text-brand-600 flex items-center gap-1.5 px-3 py-2 rounded-lg border border-brand-500/30 hover:bg-brand-500/10 transition-all">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
            Import
            <input type="file" accept=".json" className="hidden" onChange={handleImport} />
          </label>

          {history.length > 0 && (
            <>
              <button onClick={handleExport} className="text-sm font-medium text-brand-500 hover:text-brand-600 flex items-center gap-1.5 px-3 py-2 rounded-lg border border-brand-500/30 hover:bg-brand-500/10 transition-all">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                Export
              </button>
              <button onClick={onClear} className="text-sm font-medium text-red-500 hover:text-red-600 flex items-center gap-1.5 px-3 py-2 rounded-lg border border-red-500/30 hover:bg-red-500/10 transition-all">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                Clear All
              </button>
            </>
          )}
        </div>
      </div>

      {/* Compare Mode Banner */}
      {compareMode && (
        <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800/30 rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 dark:bg-purple-800/30 rounded-full flex items-center justify-center">
              <svg className="w-5 h-5 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
            </div>
            <div>
              <p className="font-semibold text-purple-900 dark:text-purple-100">Compare Mode Active</p>
              <p className="text-sm text-purple-600 dark:text-purple-400">Select {2 - compareItems.length} more {compareItems.length === 1 ? 'analysis' : 'analyses'} to compare</p>
            </div>
          </div>
          <div className="flex gap-2">
            {compareItems.map(item => (
              <span key={item.id} className="px-3 py-1 bg-purple-200 dark:bg-purple-700 text-purple-800 dark:text-purple-100 rounded-full text-xs font-medium">
                {(item.result.title || 'Untitled').slice(0, 15)}...
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Search, Filter, Sort Bar */}
      {history.length > 0 && (
        <div className="flex flex-col lg:flex-row gap-3 p-4 bg-white dark:bg-dark-800 rounded-xl border border-gray-200 dark:border-gray-800">
          {/* Search */}
          <div className="relative flex-1">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search title, description, or tags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg bg-gray-50 dark:bg-dark-900 border border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            )}
          </div>

          {/* Filter */}
          <div className="flex gap-1 p-1 bg-gray-100 dark:bg-dark-900 rounded-lg">
            {(['all', 'favorites', 'youtube', 'file'] as FilterType[]).map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-3 py-2 text-xs font-semibold rounded-md transition-all capitalize ${filterType === type
                    ? 'bg-white dark:bg-dark-700 text-brand-600 dark:text-brand-400 shadow-sm'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700'
                  }`}
              >
                {type === 'favorites' && '⭐ '}
                {type === 'all' ? 'All' : type === 'youtube' ? 'YouTube' : type === 'file' ? 'Uploads' : 'Favorites'}
              </button>
            ))}
          </div>

          {/* Sort */}
          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value as SortOption)}
            className="px-3 py-2 text-sm rounded-lg bg-gray-100 dark:bg-dark-900 border-0 text-gray-600 dark:text-gray-300 font-medium cursor-pointer"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="alphabetical">A-Z</option>
            <option value="favorites">Favorites First</option>
          </select>
        </div>
      )}

      {/* Results Count */}
      {history.length > 0 && (
        <div className="text-sm text-gray-500 dark:text-gray-400">
          Showing {processedHistory.length} of {history.length} analyses
        </div>
      )}

      {/* Empty States */}
      {history.length === 0 ? (
        <div className="bg-white dark:bg-dark-800/50 rounded-2xl border border-gray-200 dark:border-gray-800 p-12 text-center">
          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 text-gray-400 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No history yet</h3>
          <p className="text-gray-500 dark:text-gray-400 max-w-sm mx-auto mb-6">
            Analyze your first video to see it here.
          </p>
          <label className="inline-flex items-center gap-2 cursor-pointer text-sm font-medium text-brand-500 px-4 py-2 rounded-lg border border-brand-500/30 hover:bg-brand-500/10">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
            Import backup
            <input type="file" accept=".json" className="hidden" onChange={handleImport} />
          </label>
        </div>
      ) : processedHistory.length === 0 ? (
        <div className="bg-white dark:bg-dark-800/50 rounded-2xl border border-gray-200 dark:border-gray-800 p-12 text-center">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No results found</h3>
          <p className="text-gray-500 dark:text-gray-400">Try different filters or search terms.</p>
          <button onClick={() => { setSearchQuery(''); setFilterType('all'); }} className="mt-4 text-sm font-medium text-brand-500">
            Clear filters
          </button>
        </div>
      ) : (
        /* History Grid */
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {processedHistory.map((item) => (
            <div
              key={item.id}
              onClick={() => !compareMode && setSelectedItem(item)}
              className={`bg-white dark:bg-dark-800 border rounded-2xl p-5 shadow-sm hover:shadow-xl transition-all group flex flex-col relative cursor-pointer ${compareMode && compareItems.find(c => c.id === item.id)
                  ? 'border-purple-500 ring-2 ring-purple-500/20'
                  : 'border-gray-200 dark:border-gray-800 hover:border-brand-500/30'
                }`}
            >
              {/* Top Actions */}
              <div className="absolute top-3 right-3 flex gap-1">
                {/* Favorite Button */}
                <button
                  onClick={(e) => toggleFavorite(item.id, e)}
                  className={`p-1.5 rounded-lg transition-all ${item.favorite
                      ? 'text-yellow-500 bg-yellow-50 dark:bg-yellow-900/20'
                      : 'text-gray-400 hover:text-yellow-500 hover:bg-yellow-50 dark:hover:bg-yellow-900/20 opacity-0 group-hover:opacity-100'
                    }`}
                >
                  <svg className="w-4 h-4" fill={item.favorite ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                  </svg>
                </button>
                {/* Delete Button */}
                <button
                  onClick={(e) => handleDelete(item.id, e)}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all opacity-0 group-hover:opacity-100"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>

              {/* Compare Checkbox */}
              {compareMode && (
                <div className="absolute top-3 left-3">
                  <button
                    onClick={(e) => toggleCompareItem(item, e)}
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${compareItems.find(c => c.id === item.id)
                        ? 'bg-purple-600 border-purple-600 text-white'
                        : 'border-gray-300 dark:border-gray-600 hover:border-purple-500'
                      }`}
                  >
                    {compareItems.find(c => c.id === item.id) && (
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                    )}
                  </button>
                </div>
              )}

              {/* Badges Row */}
              <div className="flex flex-wrap gap-2 mb-3 pr-16">
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${item.result.sourceType === 'youtube'
                    ? 'bg-red-500/10 text-red-500'
                    : 'bg-brand-500/10 text-brand-500'
                  }`}>
                  {item.result.sourceType === 'youtube' ? 'YouTube' : 'Upload'}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-indigo-500/10 text-indigo-500">
                  {getPlatform(item.result)}
                </span>
              </div>

              <h3 className="font-bold text-gray-900 dark:text-white mb-2 line-clamp-1 group-hover:text-brand-500 transition-colors">
                {item.result.title || "Video Analysis"}
              </h3>

              <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-3 flex-1">{item.result.description}</p>

              {/* Tags */}
              <div className="flex flex-wrap gap-1 mb-3 min-h-[24px]">
                {(item.tags || []).map((tag, idx) => (
                  <span
                    key={tag}
                    className={`px-2 py-0.5 text-[10px] font-medium text-white rounded-full flex items-center gap-1 ${TAG_COLORS[idx % TAG_COLORS.length]}`}
                  >
                    {tag}
                    <button onClick={(e) => removeTag(item.id, tag, e)} className="hover:text-red-200">×</button>
                  </span>
                ))}
                {tagInput?.id === item.id ? (
                  <input
                    ref={tagInputRef}
                    type="text"
                    value={tagInput.value}
                    onChange={(e) => setTagInput({ id: item.id, value: e.target.value })}
                    onBlur={() => addTag(item.id, tagInput.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addTag(item.id, tagInput.value)}
                    placeholder="Add tag..."
                    className="px-2 py-0.5 text-[10px] rounded-full border border-gray-300 dark:border-gray-600 bg-transparent w-16 focus:outline-none focus:ring-1 focus:ring-brand-500"
                    autoFocus
                  />
                ) : (
                  <button
                    onClick={(e) => { e.stopPropagation(); setTagInput({ id: item.id, value: '' }); }}
                    className="px-2 py-0.5 text-[10px] font-medium text-gray-400 hover:text-brand-500 rounded-full border border-dashed border-gray-300 dark:border-gray-600 hover:border-brand-500 transition-colors"
                  >
                    + tag
                  </button>
                )}
              </div>

              {/* Stats */}
              <div className="flex items-center gap-3 text-[10px] text-gray-400 mb-3">
                <span className="flex items-center gap-1">
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  {item.result.duration || 'N/A'}
                </span>
                <span className="flex items-center gap-1">
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" /></svg>
                  {item.result.scenes?.length || 0} scenes
                </span>
                <span className="ml-auto">{formatDate(item.timestamp)}</span>
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-3 border-t border-gray-100 dark:border-gray-800">
                <button
                  onClick={(e) => { e.stopPropagation(); setSelectedItem(item); }}
                  className="flex-1 bg-gray-50 dark:bg-dark-900 hover:bg-brand-500 hover:text-white text-gray-600 dark:text-gray-300 py-2 rounded-lg text-xs font-bold transition-all border border-gray-200 dark:border-gray-700 hover:border-brand-500"
                >
                  View
                </button>
                <button
                  onClick={(e) => handleQuickCopy(item, e)}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all border flex items-center justify-center gap-1 ${copiedId === item.id
                      ? 'bg-green-500 text-white border-green-500'
                      : 'bg-gray-50 dark:bg-dark-900 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-purple-500 hover:text-white hover:border-purple-500'
                    }`}
                >
                  {copiedId === item.id ? '✓ Copied!' : '📋 Copy'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};