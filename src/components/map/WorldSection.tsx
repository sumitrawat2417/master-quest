import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import type { DayLesson, Phase, Project } from '../../types/quest';
import { useQuestStore } from '../../store/useQuestStore';
import {
  getDayCompletedCount,
  isDayCompleted,
  isDayUnlocked,
  isProjectUnlocked,
} from '../../utils/progression';
import { WORLD_PALETTES } from '../../utils/worldTheme';
import { QuestIcon } from '../common/QuestIcon';

interface WorldSectionProps {
  phase: Phase;
  worldDays: DayLesson[];
  allDays: DayLesson[];
  projectsByAfterDay: Map<number, Project[]>;
  activeDayNumber: number;
  onLockedClick: (message: string) => void;
}

const PATH_OFFSETS = [0, -48, -72, -44, 0, 48, 72, 44];

export function WorldSection({
  phase,
  worldDays,
  allDays,
  projectsByAfterDay,
  activeDayNumber,
  onLockedClick,
}: WorldSectionProps) {
  const navigate = useNavigate();
  const completedQuestions = useQuestStore((s) => s.completedQuestions);
  const dayReviews = useQuestStore((s) => s.dayReviews);
  const completedProjects = useQuestStore((s) => s.completedProjects);
  const settings = useQuestStore((s) => s.settings);

  const palette = WORLD_PALETTES[phase.colorToken];
  const completedDaysInWorld = worldDays.filter((d) =>
    isDayCompleted(d, completedQuestions)
  ).length;

  let trailIndex = 0;

  return (
    <section className="space-y-8" aria-label={`World ${phase.phase}: ${phase.title}`}>
      {/* Vibrant Duolingo-style World Unit Header */}
      <div
        className={`rounded-3xl ${palette.bannerBg} border-b-4 ${palette.bannerBorder} text-white px-6 py-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4`}
      >
        <div className="flex items-start sm:items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0">
            <QuestIcon name={phase.icon} className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="text-[11px] font-black uppercase tracking-widest text-white/85">
              World {phase.phase} &bull; {phase.theme} &bull; Days {phase.dayStart}&ndash;{phase.dayEnd}
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">
              {phase.title}
            </h2>
            <p className="text-sm font-semibold text-white/90 mt-0.5">
              {phase.tagline}
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-2 self-start sm:self-center px-3.5 py-2 rounded-2xl bg-black/15 text-xs font-black whitespace-nowrap">
          <QuestIcon name="Check" className="w-4 h-4" />
          <span>
            {completedDaysInWorld} / {worldDays.length} Days
          </span>
        </div>
      </div>

      {/* Winding Quest Trail */}
      <div className="flex flex-col items-center gap-7 py-2 overflow-x-hidden">
        {worldDays.map((day) => {
          const offset = PATH_OFFSETS[trailIndex % PATH_OFFSETS.length];
          trailIndex += 1;

          const unlocked = isDayUnlocked(day.day, allDays, {
            completedQuestions,
            dayReviews,
            settings,
          });
          const doneCount = getDayCompletedCount(day, completedQuestions);
          const completed = isDayCompleted(day, completedQuestions);
          const isCurrent = day.day === activeDayNumber;
          const afterProjects = projectsByAfterDay.get(day.day) ?? [];

          return (
            <div key={day.day} className="w-full flex flex-col items-center gap-7">
              {/* Day Node */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.25 }}
                style={{ transform: `translateX(${offset}px)` }}
                className="relative flex flex-col items-center group"
              >
                {/* Floating Callout above current active Day */}
                {isCurrent && (
                  <div
                    className={`mb-2 px-3 py-1 rounded-xl bg-[var(--mq-surface)] border-2 border-[var(--mq-border-strong)] shadow-sm text-xs font-black uppercase tracking-wider ${palette.badgeText} animate-bounce`}
                  >
                    Start Quest
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (unlocked) {
                      navigate(`/day/${day.day}`);
                    } else {
                      onLockedClick(
                        `Complete at least 3 challenges (or Concept + 1 challenge) on Day ${day.day - 1} to unlock Day ${day.day}, or enable Free Explore Mode.`
                      );
                    }
                  }}
                  aria-label={`Day ${day.day}: ${day.title}`}
                  className={`mq-btn-3d relative w-20 h-20 rounded-full flex items-center justify-center border-b-[6px] cursor-pointer transition-all ${
                    completed
                      ? `${palette.nodeBg} ${palette.nodeBorder} text-white shadow-md`
                      : unlocked
                        ? isCurrent
                          ? `${palette.nodeBg} ${palette.nodeBorder} text-white ring-8 ${palette.nodeRing} shadow-lg`
                          : 'bg-[var(--mq-surface)] border-2 border-[var(--mq-border-strong)] border-b-[6px] text-[var(--mq-text)] hover:border-[#1CB0F6]'
                        : 'bg-[var(--mq-surface-muted)] border-2 border-[var(--mq-border)] border-b-[6px] text-[var(--mq-text-muted)] opacity-75'
                  }`}
                >
                  <QuestIcon
                    name={
                      completed
                        ? 'Check'
                        : !unlocked
                          ? 'Lock'
                          : isCurrent
                            ? 'Play'
                            : 'Code2'
                    }
                    className="w-8 h-8"
                    strokeWidth={2.5}
                  />

                  {/* C Bonus Badge for Days with C Versions */}
                  {day.hasCVersion && unlocked && (
                    <span
                      title="Includes C language solutions"
                      className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded-lg bg-[#1CB0F6] border-2 border-[var(--mq-surface)] text-white text-[10px] font-black"
                    >
                      +C
                    </span>
                  )}
                </button>

                {/* 5-Quest Mini Progress Dots */}
                <div className="flex items-center gap-1.5 mt-2.5" aria-hidden="true">
                  {day.questions.map((q) => {
                    const qDone = Boolean(completedQuestions[q.id]);
                    return (
                      <span
                        key={q.id}
                        className={`w-2.5 h-2.5 rounded-full transition-colors ${
                          qDone
                            ? palette.nodeBg
                            : 'bg-[var(--mq-border-strong)]/60'
                        }`}
                      />
                    );
                  })}
                </div>

                {/* Node Label */}
                <div className="mt-1.5 text-center max-w-[210px]">
                  <div className="text-xs font-black text-[var(--mq-text)]">
                    Day {day.day}: {day.title}
                  </div>
                  <div className="text-[11px] font-bold text-[var(--mq-text-muted)]">
                    {doneCount}/5 Quests &bull; {day.totalXp} XP
                  </div>
                </div>
              </motion.div>

              {/* Boss Project Gates Placed After This Day */}
              {afterProjects.map((project) => {
                const pOffset = PATH_OFFSETS[trailIndex % PATH_OFFSETS.length];
                trailIndex += 1;
                const pUnlocked = isProjectUnlocked(project, allDays, {
                  completedQuestions,
                  dayReviews,
                  completedProjects,
                  settings,
                });
                const pBuilt = Boolean(completedProjects[project.id]?.built);

                return (
                  <motion.div
                    key={project.id}
                    initial={{ opacity: 0, scale: 0.96 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{ duration: 0.25 }}
                    style={{ transform: `translateX(${pOffset * 0.6}px)` }}
                    className="w-full max-w-sm"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (pUnlocked) {
                          navigate(`/project/${project.id}`);
                        } else {
                          onLockedClick(
                            `Start Day ${project.afterDay} to unlock Boss Project ${project.number}: ${project.title}.`
                          );
                        }
                      }}
                      className={`mq-btn-3d w-full text-left rounded-2xl p-4 border-2 border-b-4 flex items-center justify-between gap-3 cursor-pointer transition-all ${
                        pBuilt
                          ? 'bg-[#FFC800]/15 border-[#D4A600] text-[var(--mq-text)]'
                          : pUnlocked
                            ? 'bg-[var(--mq-surface)] border-[var(--mq-border-strong)] hover:border-[#FF9600]'
                            : 'bg-[var(--mq-surface-muted)] border-[var(--mq-border)] opacity-75'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div
                          className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border-b-4 ${
                            pBuilt
                              ? 'bg-[#FFC800] border-[#D4A600] text-[#1F2937]'
                              : pUnlocked
                                ? 'bg-[#FF9600] border-[#CC7800] text-white'
                                : 'bg-[var(--mq-border)] border-[var(--mq-border-strong)] text-[var(--mq-text-muted)]'
                          }`}
                        >
                          <QuestIcon
                            name={pBuilt ? 'Crown' : pUnlocked ? 'Shield' : 'Lock'}
                            className="w-6 h-6"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-wider text-[#CC7800] dark:text-[#FFB347]">
                            <span>Boss Project {project.number}</span>
                            <span>&bull;</span>
                            <span>{project.level}</span>
                          </div>
                          <div className="text-sm font-black truncate text-[var(--mq-text)]">
                            {project.title}
                          </div>
                          <div className="text-xs font-bold text-[var(--mq-text-muted)]">
                            {project.estimatedTime} &bull; +{project.xp} XP
                          </div>
                        </div>
                      </div>

                      <QuestIcon
                        name="ChevronRight"
                        className="w-5 h-5 text-[var(--mq-text-muted)] shrink-0"
                      />
                    </button>
                  </motion.div>
                );
              })}
            </div>
          );
        })}
      </div>
    </section>
  );
}
