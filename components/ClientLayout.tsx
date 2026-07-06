'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { ThemeProvider } from './ThemeProvider';
import { Navbar } from './Navbar';
import { AnalysisResult } from '@/types';

const HISTORY_STORAGE_KEY = 'v2p_history';
const MAX_HISTORY_ITEMS = 50;

export function ClientLayout({ children }: { children: React.ReactNode }) {
  const [historyCount, setHistoryCount] = useState(0);

  // Load history count on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (saved) {
        const items = JSON.parse(saved);
        setHistoryCount(items.length);
      }
    } catch {
      // Ignore parse errors
    }
  }, []);

  // Listen for storage events from other tabs
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === HISTORY_STORAGE_KEY) {
        try {
          const items = e.newValue ? JSON.parse(e.newValue) : [];
          setHistoryCount(items.length);
        } catch {
          // Ignore
        }
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  // Save a result to history (called from child components)
  const saveToHistory = useCallback((result: AnalysisResult) => {
    try {
      const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
      const history = saved ? JSON.parse(saved) : [];

      const historyItem = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        result,
        platform: result.generation?.platform || 'General',
        description: result.description?.substring(0, 100) || 'Video analysis'
      };

      const updated = [historyItem, ...history].slice(0, MAX_HISTORY_ITEMS);
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
      setHistoryCount(updated.length);
    } catch {
      console.error('Failed to save to history');
    }
  }, []);

  // Make saveToHistory available to child pages through a custom event
  useEffect(() => {
    const handler = (e: Event) => {
      const customEvent = e as CustomEvent<AnalysisResult>;
      saveToHistory(customEvent.detail);
    };

    window.addEventListener('v2p:saveToHistory', handler);
    return () => window.removeEventListener('v2p:saveToHistory', handler);
  }, [saveToHistory]);

  return (
    <ThemeProvider>
      <Navbar historyCount={historyCount} />
      <div className="flex-1">
        {children}
      </div>
    </ThemeProvider>
  );
}
