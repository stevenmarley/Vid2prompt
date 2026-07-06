'use client';

import { LandingPage } from '@/components/LandingPage';
import { AnalysisResult } from '@/types';

export default function Home() {
  const handleSaveToHistory = (result: AnalysisResult) => {
    // Dispatch custom event to ClientLayout
    window.dispatchEvent(
      new CustomEvent('v2p:saveToHistory', { detail: result })
    );
  };

  return <LandingPage onSaveToHistory={handleSaveToHistory} />;
}
