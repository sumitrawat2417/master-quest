import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { curriculum, getProjectById } from '../data';
import { useQuestStore } from '../store/useQuestStore';
import { isProjectUnlocked } from '../utils/progression';
import { getRankInfo } from '../utils/ranks';
import { CodeBlock } from '../components/common/CodeBlock';
import { MarkdownRenderer } from '../components/common/MarkdownRenderer';
import { QuestIcon } from '../components/common/QuestIcon';
import { TactileButton } from '../components/common/TactileButton';
import { CelebrationModal } from '../components/modals/CelebrationModal';

export function ProjectPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const project = id ? getProjectById(id.toUpperCase()) : undefined;

  const [showSolution, setShowSolution] = useState(false);
  const [celebration, setCelebration] = useState<{
    open: boolean;
    xpEarned: number;
    rankUpName: string | null;
    rankUpIcon: string;
  }>({ open: false, xpEarned: 0, rankUpName: null, rankUpIcon: 'Crown' });

  const totalXp = useQuestStore((s) => s.totalXp);
  const completedQuestions = useQuestStore((s) => s.completedQuestions);
  const dayReviews = useQuestStore((s) => s.dayReviews);
  const completedProjects = useQuestStore((s) => s.completedProjects);
  const settings = useQuestStore((s) => s.settings);
  const updateSettings = useQuestStore((s) => s.updateSettings);
  const toggleProjectRequirement = useQuestStore(
    (s) => s.toggleProjectRequirement
  );
  const toggleProjectChallenge = useQuestStore((s) => s.toggleProjectChallenge);
  const markProjectBuilt = useQuestStore((s) => s.markProjectBuilt);

  if (!project) {
    return (
      <div className="max-w-lg mx-auto py-12 text-center space-y-4">
        <h1 className="text-2xl font-black">Project Not Found</h1>
        <TactileButton onClick={() => navigate('/')}>
          Back to Quest Map
        </TactileButton>
      </div>
    );
  }

  const unlocked = isProjectUnlocked(project, curriculum.days, {
    completedQuestions,
    dayReviews,
    completedProjects,
    settings,
  });

  if (!unlocked) {
    return (
      <div className="max-w-lg mx-auto py-12 text-center space-y-5">
        <div className="w-16 h-16 mx-auto rounded-3xl bg-[#FF9600]/15 border-2 border-[#FF9600]/40 flex items-center justify-center text-[#FF9600]">
          <QuestIcon name="Lock" className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-black">
            Boss Project {project.number} is Locked
          </h1>
          <p className="text-sm font-semibold text-[var(--mq-text-muted)]">
            Complete at least 1 quest on Day {project.afterDay} to unlock this
            project, or enable Free Explore Mode.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <TactileButton
            variant="neutral"
            onClick={() => navigate(`/day/${project.afterDay}`)}
          >
            <span>Go to Day {project.afterDay}</span>
          </TactileButton>
          <TactileButton
            variant="amber"
            onClick={() => updateSettings({ unlockMode: 'free' })}
          >
            <QuestIcon name="Unlock" className="w-4 h-4" />
            <span>Enable Free Explore</span>
          </TactileButton>
        </div>
      </div>
    );
  }

  const record = completedProjects[project.id];
  const checkedReqs = record?.checkedRequirements ?? [];
  const checkedChallenges = record?.checkedChallenges ?? [];
  const isBuilt = Boolean(record?.built);

  const handleMarkBuilt = () => {
    const prevRank = getRankInfo(totalXp).currentRank;
    const { xpGained } = markProjectBuilt(project);
    const nextRank = getRankInfo(totalXp + xpGained).currentRank;
    setCelebration({
      open: true,
      xpEarned: xpGained,
      rankUpName: nextRank.name !== prevRank.name ? nextRank.name : null,
      rankUpIcon: nextRank.icon,
    });
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header Card */}
      <div className="rounded-3xl bg-[var(--mq-surface)] border-2 border-[var(--mq-border)] p-5 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 border-[var(--mq-border)] hover:bg-[var(--mq-surface-muted)] text-xs font-black cursor-pointer"
          >
            <QuestIcon name="ArrowLeft" className="w-4 h-4" />
            <span>Quest Map</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-xl bg-[#FF9600]/15 text-[#CC7800] dark:text-[#FFB347] text-xs font-black uppercase tracking-wider">
              {project.level} Level
            </span>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-[var(--mq-surface-muted)] text-xs font-bold text-[var(--mq-text-muted)]">
              <QuestIcon name="Clock" className="w-3.5 h-3.5" />
              {project.estimatedTime}
            </span>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-[#1CB0F6]/15 text-[#148BC4] dark:text-[#57C9FF] text-xs font-black">
              <QuestIcon name="Zap" className="w-3.5 h-3.5" />
              +{project.xp} XP
            </span>
          </div>
        </div>

        <div className="flex items-start gap-4">
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border-b-4 ${
              isBuilt
                ? 'bg-[#FFC800] border-[#D4A600] text-[#1F2937]'
                : 'bg-[#FF9600] border-[#CC7800] text-white'
            }`}
          >
            <QuestIcon name={isBuilt ? 'Crown' : 'Shield'} className="w-7 h-7" />
          </div>
          <div>
            <div className="text-xs font-black uppercase tracking-wider text-[#CC7800] dark:text-[#FFB347]">
              Boss Project {project.number} &bull; Unlocked After Day {project.afterDay}
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              {project.title}
            </h1>
          </div>
        </div>

        <div className="pt-2 border-t border-[var(--mq-border)]">
          <div className="text-xs font-black uppercase tracking-wider text-[var(--mq-text-muted)] mb-2">
            The Mission
          </div>
          <MarkdownRenderer content={project.missionMarkdown} />
        </div>
      </div>

      {/* Requirements Checklist */}
      <section className="rounded-3xl bg-[var(--mq-surface)] border-2 border-[var(--mq-border)] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black flex items-center gap-2">
            <QuestIcon name="SquareCheck" className="w-5 h-5 text-[#58CC02]" />
            <span>Build Requirements</span>
          </h2>
          <span className="text-xs font-black text-[var(--mq-text-muted)]">
            {checkedReqs.length} / {project.requirements.length} Checked
          </span>
        </div>

        <div className="space-y-2.5">
          {project.requirements.map((req, idx) => {
            const checked = checkedReqs.includes(idx);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => toggleProjectRequirement(project.id, idx)}
                className={`w-full text-left flex items-start gap-3 p-3.5 rounded-2xl border-2 transition-all cursor-pointer ${
                  checked
                    ? 'bg-[#58CC02]/10 border-[#58CC02]/50'
                    : 'bg-[var(--mq-surface-muted)]/50 border-[var(--mq-border)] hover:border-[var(--mq-border-strong)]'
                }`}
              >
                <QuestIcon
                  name={checked ? 'SquareCheck' : 'Square'}
                  className={`w-5 h-5 shrink-0 mt-0.5 ${
                    checked ? 'text-[#58CC02]' : 'text-[var(--mq-text-muted)]'
                  }`}
                />
                <div className={checked ? 'line-through opacity-80' : ''}>
                  <MarkdownRenderer content={req} />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Starter Solution Accordion */}
      <section className="rounded-3xl bg-[var(--mq-surface)] border-2 border-[var(--mq-border)] overflow-hidden">
        <button
          type="button"
          onClick={() => setShowSolution((v) => !v)}
          className="w-full px-5 sm:px-6 py-4 flex items-center justify-between gap-3 hover:bg-[var(--mq-surface-muted)]/60 cursor-pointer"
        >
          <span className="flex items-center gap-2.5 font-black text-base">
            <QuestIcon
              name={showSolution ? 'EyeOff' : 'Eye'}
              className="w-5 h-5 text-[#1CB0F6]"
            />
            <span>
              {showSolution
                ? 'Hide Starter Solution & Explanation'
                : 'Compare with Starter Solution (Build Yours First!)'}
            </span>
          </span>
          <QuestIcon
            name={showSolution ? 'ChevronUp' : 'ChevronDown'}
            className="w-5 h-5 text-[var(--mq-text-muted)]"
          />
        </button>

        {showSolution && (
          <div className="px-5 sm:px-6 pb-6 pt-2 border-t border-[var(--mq-border)] space-y-4">
            <CodeBlock
              code={project.starterSolutionPython}
              language="python"
              discourageCopy
              label="Starter Solution (Python)"
            />
            <div className="rounded-2xl bg-[var(--mq-surface-muted)]/70 border border-[var(--mq-border)] p-4 space-y-1.5">
              <div className="text-xs font-black uppercase tracking-wider text-[var(--mq-text-muted)]">
                How It Works
              </div>
              <MarkdownRenderer content={project.howItWorksMarkdown} />
            </div>
          </div>
        )}
      </section>

      {/* Level-Up Challenges */}
      {project.levelUpChallenges.length > 0 && (
        <section className="rounded-3xl bg-[var(--mq-surface)] border-2 border-[var(--mq-border)] p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black flex items-center gap-2">
              <QuestIcon name="Sparkles" className="w-5 h-5 text-[#CE82FF]" />
              <span>Level-Up Mastery Challenges</span>
            </h2>
            <span className="text-xs font-black text-[var(--mq-text-muted)]">
              Optional Extensions
            </span>
          </div>

          <div className="space-y-2.5">
            {project.levelUpChallenges.map((chal, idx) => {
              const checked = checkedChallenges.includes(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => toggleProjectChallenge(project.id, idx)}
                  className={`w-full text-left flex items-start gap-3 p-3.5 rounded-2xl border-2 transition-all cursor-pointer ${
                    checked
                      ? 'bg-[#CE82FF]/12 border-[#CE82FF]/60'
                      : 'bg-[var(--mq-surface-muted)]/50 border-[var(--mq-border)] hover:border-[var(--mq-border-strong)]'
                  }`}
                >
                  <QuestIcon
                    name={checked ? 'SquareCheck' : 'Square'}
                    className={`w-5 h-5 shrink-0 mt-0.5 ${
                      checked
                        ? 'text-[#A556DB]'
                        : 'text-[var(--mq-text-muted)]'
                    }`}
                  />
                  <MarkdownRenderer content={chal} />
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Boss Completion Footer */}
      <div className="rounded-3xl bg-[var(--mq-surface)] border-2 border-[var(--mq-border)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-base font-black">
            {isBuilt
              ? `Boss Project ${project.number} Defeated!`
              : 'Ready to claim your Boss Project XP?'}
          </div>
          <div className="text-xs font-bold text-[var(--mq-text-muted)]">
            {isBuilt
              ? `Earned +${project.xp} XP${record?.extended ? ' with Level-Up extension' : ''}.`
              : 'Test your code on normal and edge inputs locally first.'}
          </div>
        </div>

        <TactileButton
          variant={isBuilt ? 'neutral' : 'amber'}
          size="lg"
          onClick={handleMarkBuilt}
        >
          <QuestIcon name={isBuilt ? 'CheckCircle2' : 'Crown'} className="w-5 h-5" />
          <span>
            {isBuilt
              ? 'Project Completed'
              : `Complete Boss Project (+${project.xp} XP)`}
          </span>
        </TactileButton>
      </div>

      <CelebrationModal
        open={celebration.open}
        title={`Boss Project ${project.number} Complete!`}
        subtitle={`You built ${project.title} locally and conquered the milestone!`}
        xpEarned={celebration.xpEarned}
        rankUpName={celebration.rankUpName}
        rankUpIcon={celebration.rankUpIcon}
        primaryLabel={
          project.afterDay < 40 ? `Continue to Day ${project.afterDay + 1}` : 'View Trophy Room'
        }
        onPrimary={() => {
          setCelebration((c) => ({ ...c, open: false }));
          navigate(
            project.afterDay < 40 ? `/day/${project.afterDay + 1}` : '/trophy'
          );
        }}
        onClose={() => setCelebration((c) => ({ ...c, open: false }))}
      />
    </div>
  );
}
