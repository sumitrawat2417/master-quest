import { useEffect, useState } from 'react';
import { QuestIcon } from '../common/QuestIcon';

const FIFTEEN_MINUTES = 15 * 60;

export function StruggleTimer() {
  const [secondsLeft, setSecondsLeft] = useState(FIFTEEN_MINUTES);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const completed = secondsLeft === 0;

  return (
    <div
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-2xl border-2 text-xs font-black transition-colors ${
        completed
          ? 'bg-[#58CC02]/15 border-[#58CC02]/50 text-[#46A302] dark:text-[#7CE826]'
          : running
            ? 'bg-[#FF9600]/15 border-[#FF9600]/50 text-[#CC7800] dark:text-[#FFB347]'
            : 'bg-[var(--mq-surface)] border-[var(--mq-border)] text-[var(--mq-text)]'
      }`}
    >
      <QuestIcon name="Timer" className="w-4 h-4 shrink-0" />
      <span className="font-mono text-sm">
        {completed ? '15:00 Done!' : `${mins}:${secs}`}
      </span>

      <div className="flex items-center gap-1 pl-1 border-l border-[var(--mq-border)]">
        {!completed && (
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="p-1 rounded-lg hover:bg-[var(--mq-surface-muted)] cursor-pointer"
            aria-label={running ? 'Pause 15-minute timer' : 'Start 15-minute timer'}
            title={running ? 'Pause timer' : 'Start 15m struggle timer'}
          >
            <QuestIcon name={running ? 'Pause' : 'Play'} className="w-3.5 h-3.5" />
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            setRunning(false);
            setSecondsLeft(FIFTEEN_MINUTES);
          }}
          className="p-1 rounded-lg hover:bg-[var(--mq-surface-muted)] cursor-pointer"
          aria-label="Reset 15-minute timer"
          title="Reset 15m timer"
        >
          <QuestIcon name="RotateCcw" className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
