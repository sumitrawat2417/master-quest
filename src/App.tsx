import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { LessonPage } from './pages/LessonPage';
import { MapPage } from './pages/MapPage';
import { PlaceholderPage } from './pages/PlaceholderPage';
import { ProjectPage } from './pages/ProjectPage';

export function App() {
  return (
    <BrowserRouter>
      <AppShell>
        <Routes>
          <Route path="/" element={<MapPage />} />
          <Route path="/day/:day" element={<LessonPage />} />
          <Route path="/project/:id" element={<ProjectPage />} />
          <Route
            path="/armory"
            element={
              <PlaceholderPage
                title="Knowledge Armory"
                subtitle="Searchable Python Cheat Sheet, Python-to-C Translator, Debugging Error Decoder, Pattern Playbook, and Big-O Guide."
                icon="BookOpen"
                nextPartLabel="Part 4"
              />
            }
          />
          <Route
            path="/review"
            element={
              <PlaceholderPage
                title="Weekend Boss Review"
                subtitle="Spaced-repetition deck for re-solving flagged or low-confidence quests (+25 XP bonus)."
                icon="RotateCcw"
                nextPartLabel="Part 4"
              />
            }
          />
          <Route
            path="/trophy"
            element={
              <PlaceholderPage
                title="Trophy Room & Certificate"
                subtitle="Rank ladder, 40-day confidence heatmap, phase progress, and downloadable Master Quest Certificate."
                icon="Trophy"
                nextPartLabel="Part 4"
              />
            }
          />
          <Route
            path="/settings"
            element={
              <PlaceholderPage
                title="Settings & Progress Backup"
                subtitle="Learner name, Guided vs. Free Explore toggle, anti-copy coach setting, and JSON export/import."
                icon="Settings"
                nextPartLabel="Part 4"
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  );
}

export default App;
