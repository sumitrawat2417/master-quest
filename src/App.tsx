import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { ArmoryPage } from './pages/ArmoryPage';
import { LessonPage } from './pages/LessonPage';
import { MapPage } from './pages/MapPage';
import { ProjectPage } from './pages/ProjectPage';
import { ReviewPage } from './pages/ReviewPage';
import { SettingsPage } from './pages/SettingsPage';
import { TrophyPage } from './pages/TrophyPage';

export function App() {
  return (
    <BrowserRouter>
      <AppShell>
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
      </AppShell>
    </BrowserRouter>
  );
}

export default App;
