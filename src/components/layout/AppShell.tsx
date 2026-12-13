import { useEffect, type ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { curriculum } from '../../data';
import { useQuestStore } from '../../store/useQuestStore';
import { getRankInfo } from '../../utils/ranks';
import { getReviewPool } from '../../utils/spacedRepetition';
import { QuestIcon } from '../common/QuestIcon';

interface AppShellProps {
  children: ReactNode;
}

const NAV_ITEMS = [
  { to: '/', label: 'Quest Map', icon: 'Map' },
  { to: '/review', label: 'Review', icon: 'RotateCcw' },
  { to: '/armory', label: 'Armory', icon: 'BookOpen' },
  { to: '/trophy', label: 'Trophies', icon: 'Trophy' },
  { to: '/settings', label: 'Settings', icon: 'Settings' },
];

export function AppShell({ children }: AppShellProps) {
  const navigate = useNavigate();
  const totalXp = useQuestStore((s) => s.totalXp);
  const currentStreak = useQuestStore((s) => s.currentStreak);
  const completedQuestions = useQuestStore((s) => s.completedQuestions);
  const dayReviews = useQuestStore((s) => s.dayReviews);
  const bookmarkedQuestions = useQuestStore((s) => s.bookmarkedQuestions);
  const settings = useQuestStore((s) => s.settings);
  const updateSettings = useQuestStore((s) => s.updateSettings);

  const rankInfo = getRankInfo(totalXp);
  const reviewCount = getReviewPool(curriculum, {
    completedQuestions,
    dayReviews,
    bookmarkedQuestions,
  }).length;

  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        navigate('/armory?focus=search');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigate]);

  const toggleTheme = () => {
    updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' });
  };

  return (
    <div className="min-h-screen flex bg-[var(--mq-bg)] text-[var(--mq-text)]">
      {/* Desktop / Tablet Left Navigation Rail */}
      <aside className="hidden md:flex md:flex-col md:w-20 lg:w-64 shrink-0 sticky top-0 h-screen border-r-2 border-[var(--mq-border)] bg-[var(--mq-surface)] px-3 lg:px-4 py-5 justify-between z-30">
        <div className="space-y-6">
          {/* Brand Crest */}
          <NavLink
            to="/"
            className="flex items-center gap-3 px-2 py-1 rounded-2xl hover:bg-[var(--mq-surface-muted)] transition-colors"
          >
            <div className="w-10 h-10 rounded-xl bg-[#58CC02] border-b-4 border-[#46A302] flex items-center justify-center text-white shrink-0 shadow-sm">
              <QuestIcon name="Shield" className="w-5 h-5" strokeWidth={2.5} />
            </div>
            <div className="hidden lg:block leading-tight">
              <div className="text-lg font-black tracking-tight text-[var(--mq-text)]">
                Master Quest
              </div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#58CC02]">
                40-Day Coding Gym
              </div>
            </div>
          </NavLink>

          {/* Navigation Links */}
          <nav className="space-y-1.5" aria-label="Primary Navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `group flex items-center justify-center lg:justify-between px-3 py-3 rounded-2xl font-extrabold text-sm border-2 transition-all ${
                    isActive
                      ? 'bg-[#1CB0F6]/12 text-[#148BC4] dark:text-[#57C9FF] border-[#1CB0F6]/50'
                      : 'border-transparent text-[var(--mq-text-muted)] hover:bg-[var(--mq-surface-muted)] hover:text-[var(--mq-text)]'
                  }`
                }
              >
                <span className="flex items-center gap-3.5">
                  <QuestIcon name={item.icon} className="w-5 h-5 shrink-0" />
                  <span className="hidden lg:inline uppercase tracking-wide text-xs font-black">
                    {item.label}
                  </span>
                </span>
                {item.to === '/review' && reviewCount > 0 && (
                  <span className="hidden lg:inline-flex items-center justify-center min-w-6 h-5 px-1.5 rounded-full text-[11px] font-black bg-[#FF9600] text-white">
                    {reviewCount}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Bottom Desktop Quick Actions */}
        <div className="space-y-3">
          <div className="hidden lg:block p-3.5 rounded-2xl bg-[var(--mq-surface-muted)] border-2 border-[var(--mq-border)]">
            <div className="flex items-center justify-between text-xs font-black uppercase tracking-wider text-[var(--mq-text-muted)] mb-1.5">
              <span>Mode</span>
              <span className="inline-flex items-center gap-1 text-[#58CC02]">
                <QuestIcon
                  name={settings.unlockMode === 'guided' ? 'Compass' : 'Unlock'}
                  className="w-3.5 h-3.5"
                />
                {settings.unlockMode === 'guided' ? 'Guided' : 'Explore'}
              </span>
            </div>
            <p className="text-xs text-[var(--mq-text-muted)] leading-snug">
              Code locally in VS Code or terminal, then track XP here.
            </p>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            className="w-full flex items-center justify-center lg:justify-between px-3 py-2.5 rounded-2xl border-2 border-[var(--mq-border)] hover:bg-[var(--mq-surface-muted)] text-xs font-extrabold text-[var(--mq-text-muted)] hover:text-[var(--mq-text)] transition-colors cursor-pointer"
            aria-label="Toggle color theme"
          >
            <span className="flex items-center gap-2.5">
              <QuestIcon
                name={settings.theme === 'dark' ? 'Sun' : 'Moon'}
                className="w-4 h-4"
              />
              <span className="hidden lg:inline">
                {settings.theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
              </span>
            </span>
            <span className="hidden lg:inline text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-lg bg-[var(--mq-surface-muted)]">
              UI
            </span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 md:pb-0">
        {/* Sticky Top Status HUD */}
        <header className="sticky top-0 z-20 bg-[var(--mq-surface)]/95 backdrop-blur border-b-2 border-[var(--mq-border)] px-4 lg:px-8 py-3">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
            {/* Mobile Brand + Desktop Quick Search */}
            <div className="flex items-center gap-2.5">
              <NavLink to="/" className="md:hidden flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#58CC02] border-b-2 border-[#46A302] flex items-center justify-center text-white">
                  <QuestIcon name="Shield" className="w-4 h-4" />
                </div>
                <span className="font-black text-base tracking-tight">Master Quest</span>
              </NavLink>

              <button
                type="button"
                onClick={() => navigate('/armory?focus=search')}
                className="hidden sm:inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl border-2 border-[var(--mq-border)] bg-[var(--mq-surface-muted)]/70 hover:border-[var(--mq-border-strong)] text-xs font-bold text-[var(--mq-text-muted)] transition-colors cursor-pointer"
              >
                <QuestIcon name="Search" className="w-4 h-4" />
                <span>Search Armory &amp; Cheat Sheet</span>
                <kbd className="hidden lg:inline-block px-1.5 py-0.5 text-[10px] font-mono font-bold rounded bg-[var(--mq-surface)] border border-[var(--mq-border)]">
                  Ctrl+K
                </kbd>
              </button>
            </div>

            {/* HUD Stat Pills */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Streak Pill */}
              <div
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FF9600]/12 border-2 border-[#FF9600]/30 text-[#CC7800] dark:text-[#FFB347] font-black text-xs sm:text-sm"
                title={
                  settings.weekendFreezeEnabled
                    ? 'Daily streak (Weekend Freeze active)'
                    : 'Daily streak'
                }
              >
                <QuestIcon name="Flame" className="w-4 h-4 text-[#FF9600]" />
                <span>{currentStreak}</span>
                {settings.weekendFreezeEnabled && (
                  <QuestIcon
                    name="Snowflake"
                    className="hidden sm:inline w-3.5 h-3.5 text-[#1CB0F6]"
                  />
                )}
              </div>

              {/* XP Pill */}
              <div
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1CB0F6]/12 border-2 border-[#1CB0F6]/30 text-[#148BC4] dark:text-[#57C9FF] font-black text-xs sm:text-sm"
                title="Total Experience Points"
              >
                <QuestIcon name="Zap" className="w-4 h-4 text-[#1CB0F6]" />
                <span>{totalXp.toLocaleString()} XP</span>
              </div>

              {/* Rank Pill */}
              <button
                type="button"
                onClick={() => navigate('/trophy')}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#58CC02]/12 border-2 border-[#58CC02]/35 hover:bg-[#58CC02]/20 transition-colors cursor-pointer"
                title={`Rank: ${rankInfo.currentRank.name}`}
              >
                <QuestIcon
                  name={rankInfo.currentRank.icon}
                  className="w-4 h-4 text-[#58CC02]"
                />
                <span className="hidden sm:inline text-xs font-black text-[#46A302] dark:text-[#7CE826]">
                  {rankInfo.currentRank.name}
                </span>
              </button>

              {/* Mobile Theme Toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                className="md:hidden p-2 rounded-xl border-2 border-[var(--mq-border)] text-[var(--mq-text-muted)] cursor-pointer"
                aria-label="Toggle theme"
              >
                <QuestIcon
                  name={settings.theme === 'dark' ? 'Sun' : 'Moon'}
                  className="w-4 h-4"
                />
              </button>
            </div>
          </div>
        </header>

        {/* Page Container */}
        <main className="flex-1 px-4 lg:px-8 py-6">
          <div className="max-w-6xl mx-auto">{children}</div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[var(--mq-surface)] border-t-2 border-[var(--mq-border)] px-2 py-1.5 flex items-center justify-around"
        aria-label="Mobile Navigation"
      >
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `relative flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-[11px] font-extrabold transition-colors ${
                isActive
                  ? 'text-[#1CB0F6] bg-[#1CB0F6]/10'
                  : 'text-[var(--mq-text-muted)]'
              }`
            }
          >
            <QuestIcon name={item.icon} className="w-5 h-5" />
            <span>{item.label}</span>
            {item.to === '/review' && reviewCount > 0 && (
              <span className="absolute top-1 right-2 min-w-4 h-4 px-1 rounded-full text-[10px] font-black bg-[#FF9600] text-white flex items-center justify-center">
                {reviewCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
