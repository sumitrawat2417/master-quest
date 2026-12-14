import { useState } from 'react';
import type {
  CompletedQuestionRecord,
  Question,
  QuestionCardState,
  SavedQuestionCode,
} from '../../types/quest';
import { CodeBlock } from '../common/CodeBlock';
import { MarkdownRenderer } from '../common/MarkdownRenderer';
import { QuestIcon } from '../common/QuestIcon';
import { TactileButton } from '../common/TactileButton';
import { QuestionCodeEditor } from './QuestionCodeEditor';

interface QuestionCardProps {
  question: Question;
  record?: CompletedQuestionRecord;
  savedCode?: SavedQuestionCode;
  isBookmarked: boolean;
  onComplete: (question: Question, mode: 'solo' | 'with_help') => void;
  onToggleBookmark: (questionId: string) => void;
  onSaveCode?: (
    questionId: string,
    code: string,
    language: 'python' | 'c'
  ) => void;
}

export function QuestionCard({
  question,
  record,
  savedCode,
  isBookmarked,
  onComplete,
  onToggleBookmark,
  onSaveCode,
}: QuestionCardProps) {
  const [localState, setLocalState] = useState<QuestionCardState>(
    record ? 'COMPLETED' : 'UNSOLVED'
  );
  const [revealedHints, setRevealedHints] = useState(0);
  const [confirmPeek, setConfirmPeek] = useState(false);
  const [expandedWhenDone, setExpandedWhenDone] = useState(false);
  const [showEditor, setShowEditor] = useState(
    Boolean(savedCode?.code.trim())
  );
  const [activeLang, setActiveLang] = useState<'python' | 'c'>('python');

  const cardState: QuestionCardState = record ? 'COMPLETED' : localState;
  const hasC = Boolean(question.solutions.c);

  const handleShowHint = () => {
    setRevealedHints((prev) => Math.min(question.hints.length, prev + 1));
    if (cardState === 'UNSOLVED') {
      setLocalState('HINT_VIEWED');
    }
    setConfirmPeek(false);
  };

  const handleRevealSolution = () => {
    if (cardState === 'UNSOLVED' && !confirmPeek) {
      setConfirmPeek(true);
      return;
    }
    setConfirmPeek(false);
    setLocalState('SOLUTION_REVEALED');
  };

  const handleSolvedSolo = () => {
    onComplete(question, 'solo');
    setExpandedWhenDone(true);
    setLocalState('COMPLETED');
  };

  const handleSolvedWithHelp = () => {
    onComplete(question, 'with_help');
    setExpandedWhenDone(true);
    setLocalState('COMPLETED');
  };

  const showSolutionSection =
    cardState === 'SOLUTION_REVEALED' ||
    (cardState === 'COMPLETED' && expandedWhenDone);
  const hasSavedCode = Boolean(savedCode?.code.trim());
  const canEditCode = Boolean(onSaveCode);

  return (
    <article
      className={`rounded-3xl border-2 transition-all overflow-hidden ${
        cardState === 'COMPLETED'
          ? 'bg-[var(--mq-surface)] border-[#58CC02]/60'
          : 'bg-[var(--mq-surface)] border-[var(--mq-border)] shadow-sm'
      }`}
    >
      {/* Card Header */}
      <div className="px-5 py-4 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--mq-border)] bg-[var(--mq-surface-muted)]/50">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm shrink-0 ${
              cardState === 'COMPLETED'
                ? 'bg-[#58CC02] text-white'
                : 'bg-[#1CB0F6]/15 text-[#148BC4] dark:text-[#57C9FF]'
            }`}
          >
            {cardState === 'COMPLETED' ? (
              <QuestIcon name="Check" className="w-5 h-5" />
            ) : (
              question.id
            )}
          </div>
          <div className="min-w-0">
            <h3 className="text-base sm:text-lg font-black truncate">
              {question.id}: {question.title}
            </h3>
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[var(--mq-text-muted)]">
              <span className="inline-flex items-center gap-0.5 text-[#FF9600]">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <QuestIcon
                    key={idx}
                    name="Star"
                    className={`w-3.5 h-3.5 ${
                      idx < question.difficultyStars
                        ? 'fill-[#FF9600] text-[#FF9600]'
                        : 'text-[var(--mq-border-strong)]'
                    }`}
                  />
                ))}
              </span>
              <span>{question.difficultyLabel}</span>
              <span>&bull;</span>
              <span className="text-[#148BC4] dark:text-[#57C9FF]">
                +{question.xp} XP
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {record && (
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-black ${
                record.needsReview
                  ? 'bg-[#FF9600]/15 text-[#CC7800] dark:text-[#FFB347]'
                  : 'bg-[#58CC02]/15 text-[#46A302] dark:text-[#7CE826]'
              }`}
            >
              <QuestIcon
                name={record.needsReview ? 'RotateCcw' : 'CheckCircle2'}
                className="w-3.5 h-3.5"
              />
              <span>
                {record.needsReview ? 'Queued for Review' : 'Solved Solo'}
              </span>
            </span>
          )}

          {canEditCode && (
            <button
              type="button"
              onClick={() => {
                if (cardState === 'COMPLETED' && !expandedWhenDone) {
                  setExpandedWhenDone(true);
                  setShowEditor(true);
                } else {
                  setShowEditor((v) => !v);
                }
              }}
              aria-label={`Toggle my code editor for ${question.id}`}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 text-xs font-black transition-colors cursor-pointer ${
                showEditor
                  ? 'bg-[#1CB0F6]/15 border-[#1CB0F6]/50 text-[#148BC4] dark:text-[#57C9FF]'
                  : hasSavedCode
                    ? 'bg-[#58CC02]/12 border-[#58CC02]/40 text-[#46A302] dark:text-[#7CE826]'
                    : 'border-[var(--mq-border)] text-[var(--mq-text-muted)] hover:text-[var(--mq-text)]'
              }`}
            >
              <QuestIcon name="Terminal" className="w-3.5 h-3.5" />
              <span>{hasSavedCode ? 'My Code (Saved)' : 'My Code'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onToggleBookmark(question.id)}
            aria-label={
              isBookmarked ? 'Remove bookmark' : 'Bookmark quest for later'
            }
            title={isBookmarked ? 'Bookmarked' : 'Bookmark for later'}
            className={`p-2 rounded-xl border-2 transition-colors cursor-pointer ${
              isBookmarked
                ? 'bg-[#FF9600]/15 border-[#FF9600]/50 text-[#FF9600]'
                : 'border-[var(--mq-border)] text-[var(--mq-text-muted)] hover:text-[var(--mq-text)]'
            }`}
          >
            <QuestIcon
              name="Bookmark"
              className={`w-4 h-4 ${isBookmarked ? 'fill-[#FF9600]' : ''}`}
            />
          </button>

          {cardState === 'COMPLETED' && (
            <button
              type="button"
              onClick={() => setExpandedWhenDone((v) => !v)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border-2 border-[var(--mq-border)] text-xs font-extrabold hover:bg-[var(--mq-surface-muted)] cursor-pointer"
            >
              <span>{expandedWhenDone ? 'Hide' : 'Review'}</span>
              <QuestIcon
                name={expandedWhenDone ? 'ChevronUp' : 'ChevronDown'}
                className="w-4 h-4"
              />
            </button>
          )}
        </div>
      </div>

      {/* Card Body (Always visible unless completed & collapsed) */}
      {(cardState !== 'COMPLETED' || expandedWhenDone) && (
        <div className="p-5 space-y-4">
          <MarkdownRenderer content={question.promptMarkdown} />

          {question.exampleOutput && (
            <div className="rounded-2xl bg-[var(--mq-surface-muted)] border border-[var(--mq-border)] px-4 py-3 text-xs sm:text-sm">
              <div className="font-black uppercase tracking-wider text-[11px] text-[var(--mq-text-muted)] mb-1">
                Example Output
              </div>
              <div className="font-mono text-[var(--mq-text)]">
                {question.exampleOutput}
              </div>
            </div>
          )}

          {/* Hints Section */}
          {revealedHints > 0 && question.hints.length > 0 && (
            <div className="rounded-2xl bg-[#FF9600]/10 border-2 border-[#FF9600]/35 p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#CC7800] dark:text-[#FFB347]">
                <QuestIcon name="Lightbulb" className="w-4 h-4" />
                <span>Hint</span>
              </div>
              {question.hints.slice(0, revealedHints).map((hint, idx) => (
                <MarkdownRenderer key={idx} content={hint} />
              ))}
            </div>
          )}

          {/* Early Peek Confirmation Nudge */}
          {confirmPeek && cardState === 'UNSOLVED' && (
            <div className="rounded-2xl bg-[#1CB0F6]/10 border-2 border-[#1CB0F6]/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 text-xs sm:text-sm font-bold">
                <QuestIcon
                  name="HelpCircle"
                  className="w-5 h-5 text-[#1CB0F6] shrink-0 mt-0.5"
                />
                <span>
                  Have you tried coding it locally for 15 minutes? Struggle
                  builds the neural pathways!
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <TactileButton
                  size="sm"
                  variant="neutral"
                  onClick={() => setConfirmPeek(false)}
                >
                  Keep Trying
                </TactileButton>
                <TactileButton
                  size="sm"
                  variant="amber"
                  onClick={() => {
                    setConfirmPeek(false);
                    setLocalState('SOLUTION_REVEALED');
                  }}
                >
                  Reveal Anyway
                </TactileButton>
              </div>
            </div>
          )}

          {/* My Code Scratchpad & Reference Solution (side-by-side on desktop when both open) */}
          {(showEditor && canEditCode) || showSolutionSection ? (
            <div
              className={`grid grid-cols-1 gap-4 items-start pt-2 ${
                showEditor && canEditCode && showSolutionSection
                  ? 'lg:grid-cols-2'
                  : ''
              }`}
            >
              {showEditor && canEditCode && onSaveCode && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#148BC4] dark:text-[#57C9FF]">
                      <QuestIcon name="Terminal" className="w-4 h-4" />
                      <span>Your Written Code</span>
                    </span>
                  </div>
                  <QuestionCodeEditor
                    questionId={question.id}
                    initialCode={savedCode?.code ?? ''}
                    initialLanguage={savedCode?.language ?? 'python'}
                    hasC={hasC}
                    onSave={onSaveCode}
                  />
                </div>
              )}

              {showSolutionSection && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#58CC02]">
                      <QuestIcon name="Code2" className="w-4 h-4" />
                      <span>Reference Solution</span>
                    </span>

                    {hasC && (
                      <div className="inline-flex rounded-xl bg-[var(--mq-surface-muted)] p-1 border border-[var(--mq-border)]">
                        <button
                          type="button"
                          onClick={() => setActiveLang('python')}
                          className={`px-3 py-1 rounded-lg text-xs font-black cursor-pointer transition-colors ${
                            activeLang === 'python'
                              ? 'bg-[#1CB0F6] text-white'
                              : 'text-[var(--mq-text-muted)]'
                          }`}
                        >
                          Python
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveLang('c')}
                          className={`px-3 py-1 rounded-lg text-xs font-black cursor-pointer transition-colors ${
                            activeLang === 'c'
                              ? 'bg-[#1CB0F6] text-white'
                              : 'text-[var(--mq-text-muted)]'
                          }`}
                        >
                          C Version
                        </button>
                      </div>
                    )}
                  </div>

                  <CodeBlock
                    code={
                      activeLang === 'c' && question.solutions.c
                        ? question.solutions.c
                        : question.solutions.python
                    }
                    language={
                      activeLang === 'c' && question.solutions.c
                        ? 'c'
                        : 'python'
                    }
                    discourageCopy
                    label={
                      activeLang === 'c' && question.solutions.c
                        ? 'C Solution'
                        : 'Python Solution'
                    }
                  />
                </div>
              )}
            </div>
          ) : null}

          {showSolutionSection && (
            <div className="rounded-2xl bg-[var(--mq-surface-muted)]/70 border border-[var(--mq-border)] p-4 space-y-1.5">
              <div className="text-xs font-black uppercase tracking-wider text-[var(--mq-text-muted)]">
                Why It Works
              </div>
              <MarkdownRenderer content={question.explanationMarkdown} />
            </div>
          )}

          {/* Action Buttons per State */}
          {cardState !== 'COMPLETED' && (
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              {question.hints.length > 0 &&
                revealedHints < question.hints.length &&
                cardState !== 'SOLUTION_REVEALED' && (
                  <TactileButton
                    size="sm"
                    variant="amber"
                    onClick={handleShowHint}
                  >
                    <QuestIcon name="Lightbulb" className="w-4 h-4" />
                    <span>
                      {revealedHints === 0 ? 'Show Hint' : 'Next Hint'}
                    </span>
                  </TactileButton>
                )}

              {cardState !== 'SOLUTION_REVEALED' && (
                <TactileButton
                  size="sm"
                  variant="neutral"
                  onClick={handleRevealSolution}
                >
                  <QuestIcon name="Eye" className="w-4 h-4" />
                  <span>Compare Solution</span>
                </TactileButton>
              )}

              {cardState === 'UNSOLVED' && (
                <TactileButton
                  size="sm"
                  variant="green"
                  onClick={handleSolvedSolo}
                >
                  <QuestIcon name="Check" className="w-4 h-4" />
                  <span>I Solved It! (+{question.xp} XP)</span>
                </TactileButton>
              )}

              {cardState === 'HINT_VIEWED' && (
                <TactileButton
                  size="sm"
                  variant="green"
                  onClick={handleSolvedWithHelp}
                >
                  <QuestIcon name="Check" className="w-4 h-4" />
                  <span>Solved with Hints (+{question.xp} XP)</span>
                </TactileButton>
              )}

              {cardState === 'SOLUTION_REVEALED' && (
                <>
                  <TactileButton
                    size="sm"
                    variant="green"
                    onClick={handleSolvedWithHelp}
                  >
                    <QuestIcon name="Check" className="w-4 h-4" />
                    <span>
                      I Understood &amp; Re-typed It (+{question.xp} XP)
                    </span>
                  </TactileButton>
                  <TactileButton
                    size="sm"
                    variant="neutral"
                    onClick={() => {
                      if (!isBookmarked) onToggleBookmark(question.id);
                    }}
                  >
                    <QuestIcon name="Bookmark" className="w-4 h-4" />
                    <span>
                      {isBookmarked
                        ? 'Bookmarked for Retry'
                        : 'Bookmark to Retry Tomorrow'}
                    </span>
                  </TactileButton>
                </>
              )}
            </div>
          )}

          {cardState === 'COMPLETED' && record?.needsReview && (
            <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--mq-border)]">
              <span className="text-xs font-bold text-[var(--mq-text-muted)]">
                Re-solved cleanly from memory without hints?
              </span>
              <TactileButton
                size="sm"
                variant="green"
                onClick={() => onComplete(question, 'solo')}
              >
                <QuestIcon name="CheckCircle2" className="w-4 h-4" />
                <span>Mark Mastered Solo</span>
              </TactileButton>
            </div>
          )}
        </div>
      )}
    </article>
  );
}
