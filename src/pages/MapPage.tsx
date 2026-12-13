import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { curriculum, projectsData } from '../data';
import { useQuestStore } from '../store/useQuestStore';
import type { Project } from '../types/quest';
import { isDayCompleted, isDayUnlocked } from '../utils/progression';
import { CERTIFICATE_UNLOCK_XP, getRankInfo } from '../utils/ranks';
import { getReviewPool } from '../utils/spacedRepetition';
import { QuestIcon } from '../components/common/QuestIcon';
import { TactileButton } from '../components/common/TactileButton';
import { WorldSection } from '../components/map/WorldSection';

const GOLDEN_RULES = [
  { icon: 'Terminal', text: 'Type every line yourself — no copy-paste.' },
  { icon: 'Timer', text: 'Follow the 15-minute struggle rule.' },
  { icon: 'ScrollText', text: 'Trace small inputs on paper by hand.' },
  { icon: 'RotateCcw', text: 'Re-test tricky quests in Weekend Review.' },
  { icon: 'Flame', text: 'Show up daily to protect your streak.' },
];

export function MapPage() {
  const navigate = useNavigate();
  const [notice, setNotice] = useState<string | null>(null);

  const userName = useQuestStore((s) => s.userName);
  const totalXp = useQuestStore((s) => s.totalXp);
  const completedQuestions = useQuestStore((s) => s.completedQuestions);
  const dayReviews = useQuestStore((s) => s.dayReviews);
  const bookmarkedQuestions = useQuestStore((s) => s.bookmarkedQuestions);
  const completedProjects = useQuestStore((s) => s.completedProjects);
  const settings = useQuestStore((s) => s.settings);
  const updateSettings = useQuestStore((s) => s.updateSettings);

  const rankInfo = getRankInfo(totalXp);
  const solvedCount = Object.keys(completedQuestions).length;
  const builtProjectsCount = Object.values(completedProjects).filter(
    (p) => p.built
  ).length;
  const reviewCount = getReviewPool(curriculum, {
    completedQuestions,
    dayReviews,
    bookmarkedQuestions,
  }).length;

  const activeDay = useMemo(() => {
    const firstIncomplete = curriculum.days.find(
      (d) => !isDayCompleted(d, completedQuestions)
    );
    return firstIncomplete ?? curriculum.days[curriculum.days.length - 1];
  }, [completedQuestions]);

  const projectsByAfterDay = useMemo(() => {
    const map = new Map<number, Project[]>();
    for (const proj of projectsData.projects) {
      const list = map.get(proj.afterDay) ?? [];
      list.push(proj);
      map.set(proj.afterDay, list);
    }
    return map;
  }, []);

  const overallPercent = Math.round(
    (solvedCount / curriculum.meta.totalQuestions) * 100
  );

  const continueDayNumber = isDayUnlocked(activeDay.day, curriculum.days, {
    completedQuestions,
    dayReviews,
    settings,
  })
    ? activeDay.day
    : 1;

  return (
    <div className="space-y-6">
      {/* Locked Node Toast / Notice */}
      {notice && (
        <div className="rounded-2xl bg-[#FF9600]/15 border-2 border-[#FF9600]/50 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm font-bold text-[var(--mq-text)]">
            <QuestIcon name="Lock" className="w-4 h-4 text-[#FF9600] shrink-0" />
            <span>{notice}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {settings.unlockMode === 'guided' && (
              <TactileButton
                size="sm"
                variant="amber"
                onClick={() => {
                  updateSettings({ unlockMode: 'free' });
                  setNotice(null);
                }}
              >
                <QuestIcon name="Unlock" className="w-3.5 h-3.5" />
                Enable Free Explore
              </TactileButton>
            )}
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="px-2.5 py-1 text-xs font-extrabold text-[var(--mq-text-muted)] hover:text-[var(--mq-text)] cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Desktop Hero Quest Summary */}
      <section className="rounded-3xl bg-[var(--mq-surface)] border-2 border-[var(--mq-border)] p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#58CC02]/12 text-[#46A302] dark:text-[#7CE826] text-xs font-black uppercase tracking-wider">
              <QuestIcon name="Sparkles" className="w-3.5 h-3.5" />
              <span>Welcome back, {userName}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Day {activeDay.day}: {activeDay.title}
            </h1>
            <p className="text-sm sm:text-base font-semibold text-[var(--mq-text-muted)]">
              {activeDay.subtitle}
            </p>

            {/* Overall Quest Bar */}
            <div className="pt-1 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-extrabold text-[var(--mq-text-muted)]">
                <span>
                  {solvedCount} / {curriculum.meta.totalQuestions} Challenges &bull;{' '}
                  {builtProjectsCount} / {curriculum.meta.totalProjects} Projects
                </span>
                <span className="text-[#58CC02]">{overallPercent}% Complete</span>
              </div>
              <div className="h-3.5 rounded-full bg-[var(--mq-surface-muted)] overflow-hidden border border-[var(--mq-border)]">
                <div
                  className="h-full rounded-full bg-[#58CC02] transition-all duration-500"
                  style={{ width: `${Math.max(overallPercent, solvedCount > 0 ? 3 : 0)}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 shrink-0">
            <TactileButton
              size="lg"
              variant="green"
              onClick={() => navigate(`/day/${continueDayNumber}`)}
            >
              <QuestIcon name="Play" className="w-5 h-5" />
              <span>
                {solvedCount === 0
                  ? 'Start Day 1 Quest'
                  : `Continue Day ${continueDayNumber}`}
              </span>
            </TactileButton>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  updateSettings({
                    unlockMode:
                      settings.unlockMode === 'guided' ? 'free' : 'guided',
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 border-[var(--mq-border)] hover:border-[var(--mq-border-strong)] text-xs font-extrabold text-[var(--mq-text-muted)] hover:text-[var(--mq-text)] transition-colors cursor-pointer"
              >
                <QuestIcon
                  name={settings.unlockMode === 'guided' ? 'Lock' : 'Unlock'}
                  className="w-3.5 h-3.5"
                />
                <span>
                  {settings.unlockMode === 'guided'
                    ? 'Guided Path'
                    : 'Free Explore'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => navigate('/armory')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 border-[var(--mq-border)] hover:border-[#1CB0F6] text-xs font-extrabold text-[#148BC4] dark:text-[#57C9FF] transition-colors cursor-pointer"
              >
                <QuestIcon name="BookOpen" className="w-3.5 h-3.5" />
                <span>Cheat Sheet</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main 2-Column Desktop Layout: Winding Quest Map + Sticky Side Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-8 items-start">
        {/* Quest Map Column */}
        <div className="space-y-12">
          {curriculum.phases.map((phase) => {
            const worldDays = curriculum.days.filter(
              (d) => d.phase === phase.phase
            );
            return (
              <WorldSection
                key={phase.phase}
                phase={phase}
                worldDays={worldDays}
                allDays={curriculum.days}
                projectsByAfterDay={projectsByAfterDay}
                activeDayNumber={continueDayNumber}
                onLockedClick={(msg) => setNotice(msg)}
              />
            );
          })}
        </div>

        {/* Sticky Desktop Context Panel */}
        <aside className="space-y-5 xl:sticky xl:top-20">
          {/* Rank Ladder Card */}
          <div className="rounded-3xl bg-[var(--mq-surface)] border-2 border-[var(--mq-border)] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-[var(--mq-text-muted)]">
                Rank Progress
              </span>
              <button
                type="button"
                onClick={() => navigate('/trophy')}
                className="text-xs font-extrabold text-[#1CB0F6] hover:underline cursor-pointer"
              >
                View Ladder
              </button>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-[#58CC02]/15 border-2 border-[#58CC02]/30 flex items-center justify-center text-[#58CC02]">
                <QuestIcon name={rankInfo.currentRank.icon} className="w-6 h-6" />
              </div>
              <div>
                <div className="text-base font-black text-[var(--mq-text)]">
                  {rankInfo.currentRank.name}
                </div>
                <div className="text-xs font-bold text-[var(--mq-text-muted)]">
                  {rankInfo.nextRank
                    ? `${rankInfo.xpToNext.toLocaleString()} XP to ${rankInfo.nextRank.name}`
                    : 'Maximum Rank Achieved'}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="h-3 rounded-full bg-[var(--mq-surface-muted)] overflow-hidden border border-[var(--mq-border)]">
                <div
                  className="h-full rounded-full bg-[#1CB0F6] transition-all duration-500"
                  style={{ width: `${Math.max(rankInfo.progressPercent, totalXp > 0 ? 4 : 0)}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] font-bold text-[var(--mq-text-muted)]">
                <span>{totalXp.toLocaleString()} XP</span>
                <span>
                  Certificate: {CERTIFICATE_UNLOCK_XP.toLocaleString()} XP
                </span>
              </div>
            </div>
          </div>

          {/* Weekend Review Card */}
          <div className="rounded-3xl bg-[var(--mq-surface)] border-2 border-[var(--mq-border)] p-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#FF9600]/15 text-[#FF9600] flex items-center justify-center">
                <QuestIcon name="RotateCcw" className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-black">Weekend Review</div>
                <div className="text-xs font-bold text-[var(--mq-text-muted)]">
                  {reviewCount > 0
                    ? `${reviewCount} quest${reviewCount === 1 ? '' : 's'} queued (+25 XP bonus)`
                    : 'No flagged quests right now'}
                </div>
              </div>
            </div>
            <TactileButton
              variant={reviewCount > 0 ? 'amber' : 'neutral'}
              size="sm"
              className="w-full"
              onClick={() => navigate('/review')}
            >
              <QuestIcon name="Sparkles" className="w-4 h-4" />
              <span>{reviewCount > 0 ? 'Start Review Deck' : 'Open Review'}</span>
            </TactileButton>
          </div>

          {/* 5 Golden Rules Card */}
          <div className="rounded-3xl bg-[var(--mq-surface)] border-2 border-[var(--mq-border)] p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[var(--mq-text-muted)]">
              <QuestIcon name="Award" className="w-4 h-4 text-[#FFC800]" />
              <span>5 Golden Rules</span>
            </div>
            <ul className="space-y-2.5">
              {GOLDEN_RULES.map((rule) => (
                <li
                  key={rule.text}
                  className="flex items-start gap-2.5 text-xs font-bold text-[var(--mq-text-muted)]"
                >
                  <QuestIcon
                    name={rule.icon}
                    className="w-4 h-4 text-[#58CC02] shrink-0 mt-0.5"
                  />
                  <span>{rule.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
