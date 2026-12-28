import React from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { Layout } from './components/Layout';
import { TodayPage } from './pages/TodayPage';
import { VocabPage } from './pages/VocabPage';
import { GrammarPage } from './pages/GrammarPage';
import { PracticePage } from './pages/PracticePage';
import { ErrorLogPage } from './pages/ErrorLogPage';
import { ProgressPage } from './pages/ProgressPage';
import { LibraryPage } from './pages/LibraryPage';

const AppShell: React.FC = () => {
  const { ready } = useApp();

  if (!ready) {
    return (
      <div className="min-h-dvh bg-paper text-ink flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <div className="w-10 h-10 rounded-xl bg-sage text-white font-bold flex items-center justify-center mx-auto">
            7.5
          </div>
          <p className="text-sm text-muted">Đang mở dữ liệu học offline...</p>
        </div>
      </div>
    );
  }

  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<TodayPage />} />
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
