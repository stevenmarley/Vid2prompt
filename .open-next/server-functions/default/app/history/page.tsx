'use client';

import { useState, useEffect, useCallback } from 'react';
import { PromptHistory } from '@/components/PromptHistory';
import { HistoryItem, AnalysisResult } from '@/types';

const HISTORY_STORAGE_KEY = 'v2p_history';

export default function HistoryPage() {
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // Load history from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (saved) {
        setHistory(JSON.parse(saved));
      }
    } catch {
      console.error('Failed to load history');
    }
  }, []);

  // Save history to localStorage whenever it changes
  const saveHistory = useCallback((items: HistoryItem[]) => {
    setHistory(items);
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(items));
    // Notify the layout about the change
    window.dispatchEvent(new StorageEvent('storage', {
      key: HISTORY_STORAGE_KEY,
      newValue: JSON.stringify(items)
    }));
  }, []);

  const handleClear = useCallback(() => {
    saveHistory([]);
  }, [saveHistory]);

  const handleDelete = useCallback((id: string) => {
    saveHistory(history.filter(item => item.id !== id));
  }, [history, saveHistory]);

  const handleUpdate = useCallback((id: string, updates: Partial<HistoryItem>) => {
    saveHistory(history.map(item =>
      item.id === id ? { ...item, ...updates } : item
    ));
  }, [history, saveHistory]);

  const handleSaveToHistory = useCallback((result: AnalysisResult) => {
    const historyItem: HistoryItem = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      result,
    };
    saveHistory([historyItem, ...history]);
  }, [history, saveHistory]);

  const handleImport = useCallback((items: HistoryItem[]) => {
    saveHistory([...items, ...history]);
  }, [history, saveHistory]);

  return (
    <PromptHistory
      history={history}
      onClear={handleClear}
      onDelete={handleDelete}
      onUpdate={handleUpdate}
      onSaveToHistory={handleSaveToHistory}
      onImport={handleImport}
    />
  );
}
