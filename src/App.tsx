import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QuestIcon } from './components/common/QuestIcon';
import { AppShell } from './components/layout/AppShell';
import { MapPage } from './pages/MapPage';

const LessonPage = lazy(() =>
  import('./pages/LessonPage').then((m) => ({ default: m.LessonPage }))
);
const ProjectPage = lazy(() =>
  import('./pages/ProjectPage').then((m) => ({ default: m.ProjectPage }))
);
const ArmoryPage = lazy(() =>
  import('./pages/ArmoryPage').then((m) => ({ default: m.ArmoryPage }))
);
const ReviewPage = lazy(() =>
  import('./pages/ReviewPage').then((m) => ({ default: m.ReviewPage }))
);
const TrophyPage = lazy(() =>
  import('./pages/TrophyPage').then((m) => ({ default: m.TrophyPage }))
);
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);

function RouteLoader() {
  return (
    <div className="py-20 flex flex-col items-center justify-center gap-3 text-[var(--mq-text-muted)]">
      <div className="w-12 h-12 rounded-2xl bg-[#1CB0F6]/15 text-[#1CB0F6] flex items-center justify-center animate-pulse">
        <QuestIcon name="Sparkles" className="w-6 h-6" />
      </div>
      <span className="text-xs font-black uppercase tracking-wider">
        Loading Quest...
      </span>
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AppShell>
        <Suspense fallback={<RouteLoader />}>
          <Routes>
            <Route path="/" element={<MapPage />} />
            <Route path="/day/:day" element={<LessonPage />} />
            <Route path="/project/:id" element={<ProjectPage />} />
            <Route path="/armory" element={<ArmoryPage />} />
            <Route path="/review" element={<ReviewPage />} />
            <Route path="/trophy" element={<TrophyPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </AppShell>
    </BrowserRouter>
  );
}

export default App;
