import { useState } from 'react';
import type { DayLesson, DayReviewRecord } from '../../types/quest';
import { QuestIcon } from '../common/QuestIcon';
import { TactileButton } from '../common/TactileButton';

const CONFIDENCE_LABELS: Record<number, string> = {
  1: 'Shaky',
  2: 'Need Practice',
  3: 'Getting It',
  4: 'Solid',
  5: 'Could Teach It',
};

interface DayWrapUpProps {
  day: DayLesson;
  review?: DayReviewRecord;
  solvedCount: number;
  onSaveReflection: (confidence: number | null, learnedNote: string) => void;
}

export function DayWrapUp({
  day,
  review,
  solvedCount,
  onSaveReflection,
}: DayWrapUpProps) {
  const [confidence, setConfidence] = useState<number>(review?.confidence ?? 4);
  const [note, setNote] = useState(review?.learnedNote ?? '');

  return (
    <div className="rounded-3xl bg-[var(--mq-surface)] border-2 border-[var(--mq-border)] p-5 sm:p-7 space-y-6 shadow-sm">
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#58CC02]">
          <QuestIcon name="Award" className="w-4 h-4" />
          <span>Day {day.day} Wrap-Up</span>
        </div>
        <h2 className="text-xl font-black">Reflect &amp; Lock It In</h2>
        <p className="text-sm font-semibold text-[var(--mq-text-muted)]">
          You have completed {solvedCount} of {day.questions.length} challenges
          today. Ratings of 3 or below automatically surface in Weekend Review.
        </p>
      </div>

      {/* Confidence Rating 1-5 */}
      <div className="space-y-2.5">
        <label className="block text-xs font-black uppercase tracking-wider text-[var(--mq-text-muted)]">
          Confidence Meter (1 = Shaky, 5 = Could Teach It)
        </label>
        <div className="grid grid-cols-5 gap-2 sm:gap-3">
          {[1, 2, 3, 4, 5].map((level) => {
            const selected = confidence === level;
            return (
              <button
                key={level}
                type="button"
                onClick={() => setConfidence(level)}
                className={`mq-btn-3d rounded-2xl p-3 border-2 border-b-4 text-center cursor-pointer transition-all ${
                  selected
                    ? 'bg-[#1CB0F6] border-[#148BC4] text-white'
                    : 'bg-[var(--mq-surface-muted)] border-[var(--mq-border)] text-[var(--mq-text)] hover:border-[#1CB0F6]'
                }`}
              >
                <div className="flex justify-center mb-1">
                  <QuestIcon
                    name="Star"
                    className={`w-4 h-4 ${
                      selected ? 'fill-white text-white' : 'text-[#FF9600]'
                    }`}
                  />
                </div>
                <div className="text-base font-black">{level}</div>
                <div className="hidden sm:block text-[10px] font-bold opacity-90">
                  {CONFIDENCE_LABELS[level]}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Today I Learned Note */}
      <div className="space-y-2">
        <label
          htmlFor="learned-note"
          className="block text-xs font-black uppercase tracking-wider text-[var(--mq-text-muted)]"
        >
          Today I Learned (Personal Note)
        </label>
        <textarea
          id="learned-note"
          rows={4}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Write one insight, bug you fixed, or pattern you want to remember..."
          className="w-full rounded-2xl border-2 border-[var(--mq-border)] focus:border-[#1CB0F6] bg-[var(--mq-surface-muted)]/50 p-3.5 text-sm font-semibold outline-none transition-colors"
        />
      </div>

      <div className="flex items-center justify-between gap-4 pt-2">
        <span className="text-xs font-bold text-[var(--mq-text-muted)]">
          {day.completionMessage}
        </span>
        <TactileButton
          variant="green"
          onClick={() => onSaveReflection(confidence, note)}
        >
          <QuestIcon name="CheckCircle2" className="w-4 h-4" />
          <span>Save &amp; Finish Day</span>
        </TactileButton>
      </div>
    </div>
  );
}
