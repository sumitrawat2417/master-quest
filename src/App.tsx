import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { MapPage } from './pages/MapPage';
import { PlaceholderPage } from './pages/PlaceholderPage';

export function App() {
  return (
    <BrowserRouter>
      <AppShell>
        <Routes>
          <Route path="/" element={<MapPage />} />
          <Route
            path="/day/:day"
            element={
              <PlaceholderPage
                title="Daily Lesson Workspace"
                subtitle="Concept Corner, 15-minute Struggle Timer, 4-state Quest Cards (Python + C), and Day Wrap-Up will be built next once the Main Screen design is approved."
                icon="Code2"
                nextPartLabel="Part 3B"
              />
            }
          />
          <Route
            path="/project/:id"
            element={
              <PlaceholderPage
                title="Boss Project Arena"
                subtitle="Interactive mission briefing, requirements checklist, Starter Solution, and Level-Up Challenges will be built next."
                icon="Shield"
                nextPartLabel="Part 3B"
              />
            }
          />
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
