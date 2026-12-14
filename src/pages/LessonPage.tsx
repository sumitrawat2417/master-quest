import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { curriculum, getDayByNumber, getProjectsAfterDay } from '../data';
import { useQuestStore } from '../store/useQuestStore';
import type { Question } from '../types/quest';
import { getDayCompletedCount, isDayUnlocked } from '../utils/progression';
import { getRankInfo } from '../utils/ranks';
import { WORLD_PALETTES } from '../utils/worldTheme';
import { QuestIcon } from '../components/common/QuestIcon';
import { TactileButton } from '../components/common/TactileButton';
import { ConceptCorner } from '../components/lesson/ConceptCorner';
import { DayWrapUp } from '../components/lesson/DayWrapUp';
import { QuestionCard } from '../components/lesson/QuestionCard';
import { StruggleTimer } from '../components/lesson/StruggleTimer';
import { CelebrationModal } from '../components/modals/CelebrationModal';

type LessonTab = 'concept' | 'challenges' | 'wrapup';

export function LessonPage() {
  const { day: dayParam } = useParams();
  const navigate = useNavigate();
  const dayNum = Number(dayParam);
  const day = getDayByNumber(dayNum);

  const [activeTab, setActiveTab] = useState<LessonTab>('concept');
  const [celebration, setCelebration] = useState<{
    open: boolean;
    title: string;
    subtitle: string;
    xpEarned?: number;
    rankUpName?: string | null;
    rankUpIcon?: string;
  }>({ open: false, title: '', subtitle: '' });

  const totalXp = useQuestStore((s) => s.totalXp);
  const completedQuestions = useQuestStore((s) => s.completedQuestions);
  const bookmarkedQuestions = useQuestStore((s) => s.bookmarkedQuestions);
  const questionCode = useQuestStore((s) => s.questionCode);
  const dayReviews = useQuestStore((s) => s.dayReviews);
  const settings = useQuestStore((s) => s.settings);
  const updateSettings = useQuestStore((s) => s.updateSettings);
  const markConceptRead = useQuestStore((s) => s.markConceptRead);
  const completeQuestion = useQuestStore((s) => s.completeQuestion);
  const toggleBookmark = useQuestStore((s) => s.toggleBookmark);
  const saveQuestionCode = useQuestStore((s) => s.saveQuestionCode);
  const setDayReflection = useQuestStore((s) => s.setDayReflection);

  useEffect(() => {
    setActiveTab('concept');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [dayNum]);

  if (!day) {
    return (
      <div className="max-w-lg mx-auto py-12 text-center space-y-4">
        <h1 className="text-2xl font-black">Day Not Found</h1>
        <p className="text-sm text-[var(--mq-text-muted)]">
          Master Quest has Days 1 through 40.
        </p>
        <TactileButton onClick={() => navigate('/')}>
          Back to Quest Map
        </TactileButton>
      </div>
    );
  }

  const unlocked = isDayUnlocked(day.day, curriculum.days, {
    completedQuestions,
    dayReviews,
    settings,
  });

  if (!unlocked) {
    return (
      <div className="max-w-lg mx-auto py-12 text-center space-y-5">
        <div className="w-16 h-16 mx-auto rounded-3xl bg-[#FF9600]/15 border-2 border-[#FF9600]/40 flex items-center justify-center text-[#FF9600]">
          <QuestIcon name="Lock" className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-black">Day {day.day} is Locked</h1>
          <p className="text-sm font-semibold text-[var(--mq-text-muted)]">
            Complete at least 3 challenges (or Concept Corner + 1 challenge) on
            Day {day.day - 1}, or turn on Free Explore Mode.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <TactileButton variant="neutral" onClick={() => navigate('/')}>
            <QuestIcon name="ArrowLeft" className="w-4 h-4" />
            <span>Quest Map</span>
          </TactileButton>
          <TactileButton
            variant="amber"
            onClick={() => updateSettings({ unlockMode: 'free' })}
          >
            <QuestIcon name="Unlock" className="w-4 h-4" />
            <span>Unlock All (Free Explore)</span>
          </TactileButton>
        </div>
      </div>
    );
  }

  const phase = curriculum.phases.find((p) => p.phase === day.phase)!;
  const palette = WORLD_PALETTES[phase.colorToken];
  const review = dayReviews[String(day.day)];
  const conceptRead = Boolean(review?.conceptRead);
  const solvedCount = getDayCompletedCount(day, completedQuestions);
  const followUpProjects = getProjectsAfterDay(day.day);

  const handleCompleteQuestion = (
    question: Question,
    mode: 'solo' | 'with_help'
  ) => {
    const prevRank = getRankInfo(totalXp).currentRank;
    const { xpGained } = completeQuestion(question, mode);
    const nextRankInfo = getRankInfo(totalXp + xpGained);

    if (nextRankInfo.currentRank.name !== prevRank.name) {
      setCelebration({
        open: true,
        title: `Rank Up: ${nextRankInfo.currentRank.name}!`,
        subtitle: `You solved ${question.id}: ${question.title} and crossed a major milestone!`,
        xpEarned: xpGained,
        rankUpName: nextRankInfo.currentRank.name,
        rankUpIcon: nextRankInfo.currentRank.icon,
      });
    }
  };

  const handleSaveReflection = (
    confidence: number | null,
    learnedNote: string
  ) => {
    setDayReflection(day.day, confidence, learnedNote);
    setCelebration({
      open: true,
      title: `Day ${day.day} Wrapped Up!`,
      subtitle:
        day.completionMessage ||
        `Great work completing ${solvedCount}/5 challenges on Day ${day.day}.`,
    });
  };

  const nextTarget =
    followUpProjects.length > 0
      ? `/project/${followUpProjects[0].id}`
      : day.day < 40
        ? `/day/${day.day + 1}`
        : '/trophy';

  const nextLabel =
    followUpProjects.length > 0
      ? `Boss Project ${followUpProjects[0].number}`
      : day.day < 40
        ? `Go to Day ${day.day + 1}`
        : 'View Trophy Room';

  return (
    <div className="space-y-6">
      {/* Top Lesson Header & Duolingo-style Segmented Bar */}
      <div className="rounded-3xl bg-[var(--mq-surface)] border-2 border-[var(--mq-border)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 border-[var(--mq-border)] hover:bg-[var(--mq-surface-muted)] text-xs font-black cursor-pointer"
            >
              <QuestIcon name="ArrowLeft" className="w-4 h-4" />
              <span>Map</span>
            </button>
            <div className="text-xs font-black uppercase tracking-wider text-[var(--mq-text-muted)]">
              World {phase.phase}: {phase.title}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <StruggleTimer />
            {day.hasCVersion && (
              <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#1CB0F6]/15 text-[#148BC4] dark:text-[#57C9FF] text-xs font-black">
                <QuestIcon name="Code2" className="w-3.5 h-3.5" />
                <span>Py + C</span>
              </span>
            )}
          </div>
        </div>

        {/* Title & Segmented Progress Bar */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight">
                Day {day.day}: {day.title}
              </h1>
              <p className="text-xs sm:text-sm font-semibold text-[var(--mq-text-muted)]">
                {day.subtitle}
              </p>
            </div>
            <div className="text-xs font-black text-[var(--mq-text-muted)] whitespace-nowrap">
              {solvedCount}/5 Quests &bull; {day.totalXp} XP
            </div>
          </div>

          {/* 6-segment lesson bar: Concept + Q1..Q5 */}
          <div className="grid grid-cols-6 gap-2" aria-label="Lesson progress">
            <button
              type="button"
              onClick={() => setActiveTab('concept')}
              title="Concept Corner"
              className={`h-2.5 rounded-full transition-colors cursor-pointer ${
                conceptRead ? palette.nodeBg : 'bg-[var(--mq-surface-muted)] border border-[var(--mq-border)]'
              }`}
            />
            {day.questions.map((q) => {
              const done = Boolean(completedQuestions[q.id]);
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setActiveTab('challenges')}
                  title={`${q.id}: ${q.title}`}
                  className={`h-2.5 rounded-full transition-colors cursor-pointer ${
                    done
                      ? palette.nodeBg
                      : 'bg-[var(--mq-surface-muted)] border border-[var(--mq-border)]'
                  }`}
                />
              );
            })}
          </div>
        </div>

        {/* 3 Lesson Tabs */}
        <div className="flex flex-wrap gap-2 pt-1">
          {[
            {
              id: 'concept' as const,
              label: '1. Concept Corner',
              icon: 'BookOpen',
              done: conceptRead,
            },
            {
              id: 'challenges' as const,
              label: `2. Quest Challenges (${solvedCount}/5)`,
              icon: 'Code2',
              done: solvedCount === 5,
            },
            {
              id: 'wrapup' as const,
              label: '3. Day Wrap-Up',
              icon: 'Award',
              done: Boolean(review?.confidence),
            },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl border-2 text-xs sm:text-sm font-black cursor-pointer transition-all ${
                  active
                    ? 'bg-[#1CB0F6] border-[#148BC4] text-white'
                    : 'bg-[var(--mq-surface-muted)]/60 border-[var(--mq-border)] text-[var(--mq-text-muted)] hover:text-[var(--mq-text)]'
                }`}
              >
                <QuestIcon name={tab.icon} className="w-4 h-4" />
                <span>{tab.label}</span>
                {tab.done && !active && (
                  <QuestIcon name="CheckCircle2" className="w-4 h-4 text-[#58CC02]" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Tab Content */}
      {activeTab === 'concept' && (
        <ConceptCorner
          day={day}
          conceptRead={conceptRead}
          onMarkRead={() => markConceptRead(day.day)}
          onGoToChallenges={() => {
            if (!conceptRead) markConceptRead(day.day);
            setActiveTab('challenges');
          }}
        />
      )}

      {activeTab === 'challenges' && (
        <div className="space-y-5">
          {day.questions.map((question) => (
            <QuestionCard
              key={question.id}
              question={question}
              record={completedQuestions[question.id]}
              savedCode={questionCode[question.id]}
              isBookmarked={bookmarkedQuestions.includes(question.id)}
              onComplete={handleCompleteQuestion}
              onToggleBookmark={toggleBookmark}
              onSaveCode={saveQuestionCode}
            />
          ))}

          <div className="flex justify-end pt-2">
            <TactileButton
              variant="blue"
              onClick={() => setActiveTab('wrapup')}
            >
              <span>Continue to Day Wrap-Up</span>
              <QuestIcon name="ArrowRight" className="w-4 h-4" />
            </TactileButton>
          </div>
        </div>
      )}

      {activeTab === 'wrapup' && (
        <DayWrapUp
          day={day}
          review={review}
          solvedCount={solvedCount}
          onSaveReflection={handleSaveReflection}
        />
      )}

      {/* Day Footer Prev / Next Switcher */}
      <div className="flex items-center justify-between pt-2">
        <TactileButton
          variant="neutral"
          size="sm"
          disabled={day.day <= 1}
          onClick={() => navigate(`/day/${day.day - 1}`)}
        >
          <QuestIcon name="ArrowLeft" className="w-4 h-4" />
          <span>Previous Day</span>
        </TactileButton>

        <TactileButton
          variant="neutral"
          size="sm"
          onClick={() => navigate(nextTarget)}
        >
          <span>{nextLabel}</span>
          <QuestIcon name="ArrowRight" className="w-4 h-4" />
        </TactileButton>
      </div>

      <CelebrationModal
        open={celebration.open}
        title={celebration.title}
        subtitle={celebration.subtitle}
        xpEarned={celebration.xpEarned}
        rankUpName={celebration.rankUpName}
        rankUpIcon={celebration.rankUpIcon}
        primaryLabel={nextLabel}
        onPrimary={() => {
          setCelebration((c) => ({ ...c, open: false }));
          navigate(nextTarget);
        }}
        onClose={() => setCelebration((c) => ({ ...c, open: false }))}
      />
    </div>
  );
}
