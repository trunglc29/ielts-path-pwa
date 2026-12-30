import React from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { Layout } from './components/Layout';
import { TodayPage } from './pages/TodayPage';
import { QuestMapPage } from './pages/QuestMapPage';
import { VocabPage } from './pages/VocabPage';
import { GrammarPage } from './pages/GrammarPage';
import { PracticePage } from './pages/PracticePage';
import { ErrorLogPage } from './pages/ErrorLogPage';
import { ProgressPage } from './pages/ProgressPage';
import { LibraryPage } from './pages/LibraryPage';

const AppShell: React.FC = () => {
  const { ready, t } = useApp();

  if (!ready) {
    return (
      <div className="min-h-dvh bg-paper text-ink flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <img
            src="./icons/icon-192.png"
            alt="FluentPath"
            className="w-12 h-12 rounded-2xl object-cover mx-auto border border-sage-border"
          />
          <p className="text-sm text-muted">{t('Đang mở dữ liệu học offline...', 'Loading offline study data...')}</p>
        </div>
      </div>
    );
  }

  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<TodayPage />} />
          <Route path="map" element={<QuestMapPage />} />
          <Route path="vocab" element={<VocabPage />} />
          <Route path="grammar" element={<GrammarPage />} />
          <Route path="practice" element={<PracticePage />} />
          <Route path="errors" element={<ErrorLogPage />} />
          <Route path="progress" element={<ProgressPage />} />
          <Route path="library" element={<LibraryPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
};

export const App: React.FC = () => (
  <AppProvider>
    <AppShell />
  </AppProvider>
);

export default App;
