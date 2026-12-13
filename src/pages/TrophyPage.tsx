import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { curriculum, projectsData } from '../data';
import { useQuestStore } from '../store/useQuestStore';
import { getDayCompletedCount } from '../utils/progression';
import { RANKS, getRankInfo } from '../utils/ranks';
import { WORLD_PALETTES } from '../utils/worldTheme';
import { QuestIcon } from '../components/common/QuestIcon';
import { CertificateCard } from '../components/trophy/CertificateCard';

export function TrophyPage() {
  const navigate = useNavigate();
  const [selectedDay, setSelectedDay] = useState<number>(1);

  const userName = useQuestStore((s) => s.userName);
  const totalXp = useQuestStore((s) => s.totalXp);
  const currentStreak = useQuestStore((s) => s.currentStreak);
  const longestStreak = useQuestStore((s) => s.longestStreak);
  const completedQuestions = useQuestStore((s) => s.completedQuestions);
  const dayReviews = useQuestStore((s) => s.dayReviews);
  const completedProjects = useQuestStore((s) => s.completedProjects);

  const rankInfo = getRankInfo(totalXp);
  const solvedCount = Object.keys(completedQuestions).length;
  const builtProjectsCount = Object.values(completedProjects).filter(
    (p) => p.built
  ).length;

  const selectedDayObj = curriculum.days.find((d) => d.day === selectedDay);
  const selectedDayReview = dayReviews[String(selectedDay)];
  const selectedDaySolved = selectedDayObj
    ? getDayCompletedCount(selectedDayObj, completedQuestions)
    : 0;

  return (
    <div className="space-y-6">
      {/* Top Summary Metrics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 no-print">
        {[
          {
            label: 'Total XP',
            value: totalXp.toLocaleString(),
            icon: 'Zap',
            color: 'text-[#1CB0F6]',
            bg: 'bg-[#1CB0F6]/12',
          },
          {
            label: 'Quests Solved',
            value: `${solvedCount} / ${curriculum.meta.totalQuestions}`,
            icon: 'CheckCircle2',
            color: 'text-[#58CC02]',
            bg: 'bg-[#58CC02]/12',
          },
          {
            label: 'Boss Projects',
            value: `${builtProjectsCount} / ${curriculum.meta.totalProjects}`,
            icon: 'Shield',
            color: 'text-[#FF9600]',
            bg: 'bg-[#FF9600]/12',
          },
          {
            label: 'Best Streak',
            value: `${longestStreak}d (now ${currentStreak}d)`,
            icon: 'Flame',
            color: 'text-[#FF4B4B]',
            bg: 'bg-[#FF4B4B]/12',
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-3xl bg-[var(--mq-surface)] border-2 border-[var(--mq-border)] p-4 sm:p-5 flex items-center gap-3.5"
          >
            <div
              className={`w-11 h-11 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center shrink-0`}
            >
              <QuestIcon name={stat.icon} className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-black uppercase tracking-wider text-[var(--mq-text-muted)]">
                {stat.label}
              </div>
              <div className="text-lg sm:text-xl font-black">{stat.value}</div>
            </div>
          </div>
        ))}
      </section>

      {/* Rank Ladder & World Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 no-print">
        {/* 7-Rank Ladder */}
        <section className="rounded-3xl bg-[var(--mq-surface)] border-2 border-[var(--mq-border)] p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black flex items-center gap-2">
              <QuestIcon name="Trophy" className="w-5 h-5 text-[#FFC800]" />
              <span>7-Rank Progression Ladder</span>
            </h2>
            <span className="text-xs font-black text-[#58CC02]">
              {rankInfo.currentRank.name}
            </span>
          </div>

          <div className="space-y-2.5">
            {RANKS.map((rank) => {
              const unlocked = totalXp >= rank.minXp;
              const isCurrent = rankInfo.currentRank.name === rank.name;
              return (
                <div
                  key={rank.name}
                  className={`flex items-center justify-between gap-3 p-3 rounded-2xl border-2 ${
                    isCurrent
                      ? 'bg-[#58CC02]/12 border-[#58CC02]/50'
                      : unlocked
                        ? 'bg-[var(--mq-surface-muted)]/60 border-[var(--mq-border)]'
                        : 'bg-[var(--mq-surface-muted)]/30 border-[var(--mq-border)] opacity-65'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0"
                      style={{
                        backgroundColor: unlocked ? rank.color : '#94A3B8',
                      }}
                    >
                      <QuestIcon name={rank.icon} className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-black">{rank.name}</div>
                      <div className="text-[11px] font-bold text-[var(--mq-text-muted)]">
                        {rank.milestone}
                      </div>
                    </div>
                  </div>
                  <div className="text-xs font-black">
                    {rank.minXp.toLocaleString()} XP
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* World / Phase XP Breakdown */}
        <section className="rounded-3xl bg-[var(--mq-surface)] border-2 border-[var(--mq-border)] p-5 sm:p-6 space-y-4">
          <h2 className="text-lg font-black flex items-center gap-2">
            <QuestIcon name="Compass" className="w-5 h-5 text-[#1CB0F6]" />
            <span>Progress by World</span>
          </h2>

          <div className="space-y-4">
            {curriculum.phases.map((phase) => {
              const palette = WORLD_PALETTES[phase.colorToken];
              const pDays = curriculum.days.filter(
                (d) => d.phase === phase.phase
              );
              const pQuestions = pDays.flatMap((d) => d.questions);
              const pProjects = projectsData.projects.filter(
                (p) => p.phase === phase.phase
              );

              const maxXp =
                pQuestions.reduce((s, q) => s + q.xp, 0) +
                pProjects.reduce((s, p) => s + p.xp, 0);
              const earnedXp =
                pQuestions.reduce(
                  (s, q) => s + (completedQuestions[q.id]?.xpEarned ?? 0),
                  0
                ) +
                pProjects.reduce(
                  (s, p) =>
                    s +
                    (completedProjects[p.id]?.built
                      ? completedProjects[p.id].xpEarned
                      : 0),
                  0
                );
              const pct = maxXp > 0 ? Math.round((earnedXp / maxXp) * 100) : 0;

              return (
                <div key={phase.phase} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-black">
                    <span className="flex items-center gap-2">
                      <QuestIcon name={phase.icon} className="w-4 h-4" />
                      <span>
                        World {phase.phase}: {phase.title}
                      </span>
                    </span>
                    <span className="text-[var(--mq-text-muted)]">
                      {earnedXp.toLocaleString()} / {maxXp.toLocaleString()} XP (
                      {pct}%)
                    </span>
                  </div>
                  <div className="h-3 rounded-full bg-[var(--mq-surface-muted)] overflow-hidden border border-[var(--mq-border)]">
                    <div
                      className={`h-full rounded-full ${palette.nodeBg} transition-all duration-500`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* 40-Day Confidence Heatmap */}
      <section className="rounded-3xl bg-[var(--mq-surface)] border-2 border-[var(--mq-border)] p-5 sm:p-6 space-y-4 no-print">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-black flex items-center gap-2">
              <QuestIcon name="Calendar" className="w-5 h-5 text-[#58CC02]" />
              <span>40-Day Confidence Heatmap</span>
            </h2>
            <p className="text-xs font-semibold text-[var(--mq-text-muted)]">
              Click any day tile to inspect your confidence rating, notes, or
              jump directly to that lesson.
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-bold text-[var(--mq-text-muted)]">
            <span className="inline-flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-[var(--mq-surface-muted)] border border-[var(--mq-border)]" />
              Unrated
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-[#FF9600]" />
              1&ndash;3 Review
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-[#58CC02]" />
              4&ndash;5 Solid
            </span>
          </div>
        </div>

        <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2">
          {curriculum.days.map((d) => {
            const rev = dayReviews[String(d.day)];
            const solved = getDayCompletedCount(d, completedQuestions);
            const conf = rev?.confidence ?? null;
            const isSelected = selectedDay === d.day;

            let toneClass =
              'bg-[var(--mq-surface-muted)] border-[var(--mq-border)] text-[var(--mq-text-muted)]';
            if (conf !== null && conf <= 3) {
              toneClass =
                'bg-[#FF9600]/20 border-[#FF9600]/60 text-[#CC7800] dark:text-[#FFB347]';
            } else if (conf !== null && conf >= 4) {
              toneClass =
                'bg-[#58CC02]/20 border-[#58CC02]/60 text-[#46A302] dark:text-[#7CE826]';
            } else if (solved > 0) {
              toneClass =
                'bg-[#1CB0F6]/15 border-[#1CB0F6]/50 text-[#148BC4] dark:text-[#57C9FF]';
            }

            return (
              <button
                key={d.day}
                type="button"
                onClick={() => setSelectedDay(d.day)}
                className={`rounded-xl p-2 border-2 text-center cursor-pointer transition-all ${toneClass} ${
                  isSelected ? 'ring-2 ring-[#1CB0F6] scale-[1.03]' : ''
                }`}
              >
                <div className="text-xs font-black">D{d.day}</div>
                <div className="text-[10px] font-bold">
                  {conf ? `${conf}/5` : `${solved}/5`}
                </div>
              </button>
            );
          })}
        </div>

        {selectedDayObj && (
          <div className="rounded-2xl bg-[var(--mq-surface-muted)]/60 border border-[var(--mq-border)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="text-sm font-black">
                Day {selectedDayObj.day}: {selectedDayObj.title} (
                {selectedDaySolved}/5 solved)
              </div>
              <div className="text-xs font-semibold text-[var(--mq-text-muted)]">
                {selectedDayReview?.learnedNote
                  ? `Note: "${selectedDayReview.learnedNote}"`
                  : 'No personal reflection note saved for this day yet.'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate(`/day/${selectedDayObj.day}`)}
              className="px-3.5 py-2 rounded-xl bg-[#1CB0F6] text-white text-xs font-black cursor-pointer shrink-0"
            >
              Open Day {selectedDayObj.day}
            </button>
          </div>
        )}
      </section>

      {/* Certificate of Completion */}
      <CertificateCard
        userName={userName}
        totalXp={totalXp}
        solvedCount={solvedCount}
        builtProjectsCount={builtProjectsCount}
      />
    </div>
  );
}
