import { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'framer-motion';
import { QuestIcon } from '../common/QuestIcon';
import { TactileButton } from '../common/TactileButton';

interface CelebrationModalProps {
  open: boolean;
  title: string;
  subtitle: string;
  xpEarned?: number;
  rankUpName?: string | null;
  rankUpIcon?: string;
  primaryLabel?: string;
  onPrimary?: () => void;
  onClose: () => void;
}

export function CelebrationModal({
  open,
  title,
  subtitle,
  xpEarned,
  rankUpName,
  rankUpIcon = 'Crown',
  primaryLabel = 'Back to Quest Map',
  onPrimary,
  onClose,
}: CelebrationModalProps) {
  useEffect(() => {
    if (!open) return;
    try {
      confetti({
        particleCount: 85,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch {
      // Ignore canvas-confetti errors in headless/test environments
    }
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="w-full max-w-md rounded-3xl bg-[var(--mq-surface)] border-2 border-[var(--mq-border-strong)] p-6 sm:p-8 text-center shadow-2xl space-y-5"
          >
            <div className="w-16 h-16 mx-auto rounded-3xl bg-[#FFC800]/20 border-2 border-[#FFC800] flex items-center justify-center text-[#CC7800] dark:text-[#FFC800]">
              <QuestIcon
                name={rankUpName ? rankUpIcon : 'PartyPopper'}
                className="w-8 h-8"
              />
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-black tracking-tight">{title}</h2>
              <p className="text-sm font-semibold text-[var(--mq-text-muted)]">
                {subtitle}
              </p>
            </div>

            {typeof xpEarned === 'number' && xpEarned > 0 && (
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#1CB0F6]/15 border-2 border-[#1CB0F6]/40 text-[#148BC4] dark:text-[#57C9FF] font-black text-base">
                <QuestIcon name="Zap" className="w-5 h-5" />
                <span>+{xpEarned} XP Earned</span>
              </div>
            )}

            {rankUpName && (
              <div className="rounded-2xl bg-[#58CC02]/15 border-2 border-[#58CC02]/40 p-3.5 text-sm font-black text-[#46A302] dark:text-[#7CE826] flex items-center justify-center gap-2">
                <QuestIcon name={rankUpIcon} className="w-5 h-5" />
                <span>Rank Up! You are now a {rankUpName}!</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              {onPrimary && (
                <TactileButton
                  variant="green"
                  className="flex-1"
                  onClick={onPrimary}
                >
                  <span>{primaryLabel}</span>
                  <QuestIcon name="ArrowRight" className="w-4 h-4" />
                </TactileButton>
              )}
              <TactileButton
                variant="neutral"
                className="flex-1"
                onClick={onClose}
              >
                <span>Stay Here</span>
              </TactileButton>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
