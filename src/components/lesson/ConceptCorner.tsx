import type { DayLesson } from '../../types/quest';
import { MarkdownRenderer } from '../common/MarkdownRenderer';
import { QuestIcon } from '../common/QuestIcon';
import { TactileButton } from '../common/TactileButton';

interface ConceptCornerProps {
  day: DayLesson;
  conceptRead: boolean;
  onMarkRead: () => void;
  onGoToChallenges: () => void;
}

export function ConceptCorner({
  day,
  conceptRead,
  onMarkRead,
  onGoToChallenges,
}: ConceptCornerProps) {
  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-[var(--mq-surface)] border-2 border-[var(--mq-border)] p-5 sm:p-7 shadow-sm">
        <div className="flex items-center gap-2.5 text-xs font-black uppercase tracking-wider text-[#148BC4] dark:text-[#57C9FF] mb-4">
          <QuestIcon name="BookOpen" className="w-4 h-4" />
          <span>Concept Corner &bull; Day {day.day}</span>
        </div>

        <MarkdownRenderer content={day.conceptCornerMarkdown} />
      </div>

      <div className="rounded-3xl bg-[var(--mq-surface)] border-2 border-[var(--mq-border)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
              conceptRead
                ? 'bg-[#58CC02] text-white'
                : 'bg-[var(--mq-surface-muted)] text-[var(--mq-text-muted)]'
            }`}
          >
            <QuestIcon name={conceptRead ? 'CheckCircle2' : 'Terminal'} className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-black">
              {conceptRead
                ? 'Concept Corner Checked Off'
                : 'Type the mini examples in your local editor'}
            </div>
            <div className="text-xs font-semibold text-[var(--mq-text-muted)]">
              Golden Rule #1: typing builds syntax fluency from Day 1.
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!conceptRead && (
            <TactileButton variant="blue" size="sm" onClick={onMarkRead}>
              <QuestIcon name="Check" className="w-4 h-4" />
              <span>I&apos;ve Read &amp; Typed Examples</span>
            </TactileButton>
          )}
          <TactileButton variant="green" size="sm" onClick={onGoToChallenges}>
            <span>Go to Quest Challenges</span>
            <QuestIcon name="ArrowRight" className="w-4 h-4" />
          </TactileButton>
        </div>
      </div>
    </div>
  );
}
