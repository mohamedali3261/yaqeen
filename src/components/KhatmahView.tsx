import React from 'react';
import { KhatmahTracker } from './KhatmahTracker';
import { useApp } from '../context/AppContext';

export const KhatmahView: React.FC = () => {
  const { setActiveTab, theme, language } = useApp();
  return <div className="relative z-10 isolate max-w-5xl mx-auto pb-24 pt-4 opacity-100 overflow-visible">
    <KhatmahTracker theme={theme} language={language} onNavigateToQuranPage={(page: number) => { localStorage.setItem('sakinah_last_quran_page', String(page)); localStorage.setItem('sakinah_trigger_standalone_mushaf', 'true'); setActiveTab('quran'); }} />
  </div>;
};
