import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { curriculum, getQuestionById } from '../data';
import {
  WEEKEND_REVIEW_BONUS_XP,
  useQuestStore,
} from '../store/useQuestStore';
import { getRankInfo } from '../utils/ranks';
import {
  getReviewPool,
  pickWeekendReviewDeck,
} from '../utils/spacedRepetition';
import { CodeBlock } from '../components/common/CodeBlock';
import { MarkdownRenderer } from '../components/common/MarkdownRenderer';
import { QuestIcon } from '../components/common/QuestIcon';
import { TactileButton } from '../components/common/TactileButton';
import { CelebrationModal } from '../components/modals/CelebrationModal';

export function ReviewPage() {
  const navigate = useNavigate();
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [clearedInSession, setClearedInSession] = useState<string[]>([]);
  const [bonusClaimed, setBonusClaimed] = useState(false);
  const [celebration, setCelebration] = useState<{
    open: boolean;
    rankUpName: string | null;
    rankUpIcon: string;
  }>({ open: false, rankUpName: null, rankUpIcon: 'Crown' });

  const totalXp = useQuestStore((s) => s.totalXp);
  const completedQuestions = useQuestStore((s) => s.completedQuestions);
  const dayReviews = useQuestStore((s) => s.dayReviews);
  const bookmarkedQuestions = useQuestStore((s) => s.bookmarkedQuestions);
  const completeWeekendReviewQuestion = useQuestStore(
    (s) => s.completeWeekendReviewQuestion
  );
  const claimWeekendReviewBonus = useQuestStore(
    (s) => s.claimWeekendReviewBonus
  );
  const toggleBookmark = useQuestStore((s) => s.toggleBookmark);

  const fullPool = useMemo(
    () =>
      getReviewPool(curriculum, {
        completedQuestions,
        dayReviews,
        bookmarkedQuestions,
      }),
    [completedQuestions, dayReviews, bookmarkedQuestions]
  );

  const deck = useMemo(
    () =>
      pickWeekendReviewDeck(
        curriculum,
        { completedQuestions, dayReviews, bookmarkedQuestions },
        3
      ),
    [completedQuestions, dayReviews, bookmarkedQuestions]
  );

  const bookmarkedList = useMemo(
    () =>
      bookmarkedQuestions
        .map((id) => getQuestionById(id))
        .filter((q): q is NonNullable<typeof q> => Boolean(q)),
    [bookmarkedQuestions]
  );

  const handleMarkReSolved = (questionId: string) => {
    completeWeekendReviewQuestion(questionId);
    setClearedInSession((prev) =>
      prev.includes(questionId) ? prev : [...prev, questionId]
    );
  };

  const handleClaimBonus = () => {
    const prevRank = getRankInfo(totalXp).currentRank;
    claimWeekendReviewBonus();
    const nextRank = getRankInfo(totalXp + WEEKEND_REVIEW_BONUS_XP).currentRank;
    setBonusClaimed(true);
    setCelebration({
      open: true,
      rankUpName: nextRank.name !== prevRank.name ? nextRank.name : null,
      rankUpIcon: nextRank.icon,
    });
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="rounded-3xl bg-[var(--mq-surface)] border-2 border-[var(--mq-border)] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#FF9600]/15 border-2 border-[#FF9600]/40 flex items-center justify-center text-[#FF9600] shrink-0">
            <QuestIcon name="RotateCcw" className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight">
              Weekend Boss Review
            </h1>
            <p className="text-xs sm:text-sm font-semibold text-[var(--mq-text-muted)]">
              Re-solve flagged or low-confidence quests without looking. Earn +
              {WEEKEND_REVIEW_BONUS_XP} XP for clearing your review deck!
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#FF9600]/12 border border-[#FF9600]/30 text-xs font-black text-[#CC7800] dark:text-[#FFB347] whitespace-nowrap">
          <span>{fullPool.length} in Review Queue</span>
        </div>
      </div>

      {/* Review Deck */}
      {deck.length === 0 && clearedInSession.length === 0 ? (
        <div className="rounded-3xl bg-[var(--mq-surface)] border-2 border-[var(--mq-border)] p-8 text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#58CC02]/15 text-[#58CC02] flex items-center justify-center">
            <QuestIcon name="CheckCircle2" className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-black">Your Review Queue is Clear!</h2>
            <p className="text-sm font-semibold text-[var(--mq-text-muted)] max-w-md mx-auto">
              Questions solved with hints or days rated 3 stars or lower will
              automatically appear here for spaced repetition.
            </p>
          </div>
          <TactileButton variant="green" onClick={() => navigate('/')}>
            <QuestIcon name="Map" className="w-4 h-4" />
            <span>Back to Quest Map</span>
          </TactileButton>
        </div>
      ) : (
        <div className="space-y-4">
          {deck.map(({ question, reason }) => {
            const revealed = Boolean(revealedIds[question.id]);
            const cleared = clearedInSession.includes(question.id);
            return (
              <article
                key={question.id}
                className="rounded-3xl bg-[var(--mq-surface)] border-2 border-[var(--mq-border)] p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-black uppercase tracking-wider text-[#CC7800] dark:text-[#FFB347]">
                      Day {question.day} &bull;{' '}
                      {reason === 'needs_review'
                        ? 'Solved With Hints'
                        : reason === 'low_confidence'
                          ? 'Low Confidence Day'
                          : 'Bookmarked'}
                    </div>
                    <h2 className="text-lg font-black">
                      {question.id}: {question.title}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate(`/day/${question.day}`)}
                    className="text-xs font-extrabold text-[#1CB0F6] hover:underline cursor-pointer"
                  >
                    Open Day {question.day}
                  </button>
                </div>

                <MarkdownRenderer content={question.promptMarkdown} />

                {revealed && (
                  <div className="space-y-3 pt-2 border-t border-[var(--mq-border)]">
                    <CodeBlock
                      code={question.solutions.python}
                      language="python"
                      discourageCopy
                      label="Python Solution"
                    />
                    <MarkdownRenderer content={question.explanationMarkdown} />
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <TactileButton
                    size="sm"
                    variant="neutral"
                    onClick={() =>
                      setRevealedIds((prev) => ({
                        ...prev,
                        [question.id]: !prev[question.id],
                      }))
                    }
                  >
                    <QuestIcon
                      name={revealed ? 'EyeOff' : 'Eye'}
                      className="w-4 h-4"
                    />
                    <span>{revealed ? 'Hide Solution' : 'Check Solution'}</span>
                  </TactileButton>

                  <TactileButton
                    size="sm"
                    variant="green"
                    disabled={cleared}
                    onClick={() => handleMarkReSolved(question.id)}
                  >
                    <QuestIcon name="CheckCircle2" className="w-4 h-4" />
                    <span>
                      {cleared ? 'Cleared!' : 'Re-Solved From Memory'}
                    </span>
                  </TactileButton>
                </div>
              </article>
            );
          })}

          {clearedInSession.length > 0 && !bonusClaimed && (
            <div className="rounded-3xl bg-[#58CC02]/12 border-2 border-[#58CC02]/50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-base font-black text-[#46A302] dark:text-[#7CE826]">
                  Great Spaced-Repetition Session!
                </div>
                <div className="text-xs font-bold text-[var(--mq-text-muted)]">
                  Cleared {clearedInSession.length} quest
                  {clearedInSession.length === 1 ? '' : 's'} from memory.
                </div>
              </div>
              <TactileButton variant="green" onClick={handleClaimBonus}>
                <QuestIcon name="Zap" className="w-4 h-4" />
                <span>Claim +{WEEKEND_REVIEW_BONUS_XP} XP Bonus</span>
              </TactileButton>
            </div>
          )}
        </div>
      )}

      {/* Bookmarked Quests */}
      {bookmarkedList.length > 0 && (
        <section className="rounded-3xl bg-[var(--mq-surface)] border-2 border-[var(--mq-border)] p-5 sm:p-6 space-y-3">
          <h2 className="text-base font-black flex items-center gap-2">
            <QuestIcon name="Bookmark" className="w-5 h-5 text-[#FF9600]" />
            <span>Bookmarked Quests ({bookmarkedList.length})</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {bookmarkedList.map((q) => (
              <div
                key={q.id}
                className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-[var(--mq-surface-muted)]/60 border border-[var(--mq-border)]"
              >
                <button
                  type="button"
                  onClick={() => navigate(`/day/${q.day}`)}
                  className="text-left min-w-0 cursor-pointer"
                >
                  <div className="text-xs font-black text-[#1CB0F6]">
                    Day {q.day} &bull; {q.id}
                  </div>
                  <div className="text-sm font-bold truncate">{q.title}</div>
                </button>
                <button
                  type="button"
                  onClick={() => toggleBookmark(q.id)}
                  className="p-1.5 rounded-lg text-[var(--mq-text-muted)] hover:text-[#FF4B4B] cursor-pointer"
                  aria-label={`Remove bookmark for ${q.id}`}
                >
                  <QuestIcon name="X" className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      <CelebrationModal
        open={celebration.open}
        title="Weekend Review Bonus Claimed!"
        subtitle="Spaced repetition locks core patterns into long-term memory."
        xpEarned={WEEKEND_REVIEW_BONUS_XP}
        rankUpName={celebration.rankUpName}
        rankUpIcon={celebration.rankUpIcon}
        primaryLabel="Back to Quest Map"
        onPrimary={() => {
          setCelebration((c) => ({ ...c, open: false }));
          navigate('/');
        }}
        onClose={() => setCelebration((c) => ({ ...c, open: false }))}
      />
    </div>
  );
}
