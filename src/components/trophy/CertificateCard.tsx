import { useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { CERTIFICATE_UNLOCK_XP } from '../../utils/ranks';
import { getLocalDateKey } from '../../utils/streak';
import { QuestIcon } from '../common/QuestIcon';
import { TactileButton } from '../common/TactileButton';

interface CertificateCardProps {
  userName: string;
  totalXp: number;
  solvedCount: number;
  builtProjectsCount: number;
}

export function CertificateCard({
  userName,
  totalXp,
  solvedCount,
  builtProjectsCount,
}: CertificateCardProps) {
  const certRef = useRef<HTMLDivElement | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);

  const unlocked = totalXp >= CERTIFICATE_UNLOCK_XP;
  const remaining = Math.max(0, CERTIFICATE_UNLOCK_XP - totalXp);
  const todayLabel = getLocalDateKey();

  const handleDownloadPng = async () => {
    if (!certRef.current) return;
    setDownloading(true);
    setExportError(null);
    try {
      const dataUrl = await toPng(certRef.current, {
        cacheBust: true,
        pixelRatio: 2,
      });
      const link = document.createElement('a');
      link.download = `master-quest-certificate-${userName.toLowerCase().replace(/\s+/g, '-')}.png`;
      link.href = dataUrl;
      link.click();
    } catch {
      setExportError(
        'Could not generate PNG in this browser. Try Print / Save PDF instead.'
      );
    } finally {
      setDownloading(false);
    }
  };

  return (
    <section className="rounded-3xl bg-[var(--mq-surface)] border-2 border-[var(--mq-border)] p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              unlocked
                ? 'bg-[#FFC800]/20 text-[#CC7800] dark:text-[#FFC800]'
                : 'bg-[var(--mq-surface-muted)] text-[var(--mq-text-muted)]'
            }`}
          >
            <QuestIcon name={unlocked ? 'Award' : 'Lock'} className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-black">
              Master Quest Certificate of Completion
            </h2>
            <p className="text-xs font-bold text-[var(--mq-text-muted)]">
              {unlocked
                ? 'Unlocked! Download as PNG or print to PDF.'
                : `Earn ${remaining.toLocaleString()} more XP to reach ${CERTIFICATE_UNLOCK_XP.toLocaleString()} XP (Coding Legend).`}
            </p>
          </div>
        </div>

        {unlocked && (
          <div className="flex flex-wrap items-center gap-2">
            <TactileButton
              size="sm"
              variant="amber"
              disabled={downloading}
              onClick={handleDownloadPng}
            >
              <QuestIcon name="Download" className="w-4 h-4" />
              <span>{downloading ? 'Rendering...' : 'Download PNG'}</span>
            </TactileButton>
            <TactileButton
              size="sm"
              variant="neutral"
              onClick={() => window.print()}
            >
              <QuestIcon name="Printer" className="w-4 h-4" />
              <span>Print / PDF</span>
            </TactileButton>
          </div>
        )}
      </div>

      {exportError && (
        <div className="text-xs font-bold text-[#FF4B4B] no-print">
          {exportError}
        </div>
      )}

      {/* Certificate Canvas */}
      <div
        ref={certRef}
        className={`relative rounded-3xl border-4 p-7 sm:p-10 text-center space-y-5 overflow-hidden ${
          unlocked
            ? 'bg-gradient-to-br from-[#FFFDF4] via-white to-[#F0F9FF] dark:from-[#1B2A32] dark:via-[#16232B] dark:to-[#1E313D] border-[#FFC800]'
            : 'bg-[var(--mq-surface-muted)]/60 border-dashed border-[var(--mq-border-strong)] opacity-75'
        }`}
      >
        <div className="flex items-center justify-center gap-2 text-xs font-black uppercase tracking-[0.22em] text-[#CC7800] dark:text-[#FFC800]">
          <QuestIcon name="Crown" className="w-4 h-4" />
          <span>Master Quest &bull; 40-Day Programming Gym</span>
        </div>

        <h3 className="text-2xl sm:text-3xl font-black tracking-tight">
          Certificate of Completion
        </h3>

        <p className="text-sm font-semibold text-[var(--mq-text-muted)] max-w-xl mx-auto">
          This certifies that
        </p>

        <div className="text-2xl sm:text-3xl font-black text-[#148BC4] dark:text-[#57C9FF] border-b-2 border-[var(--mq-border-strong)] pb-2 max-w-md mx-auto">
          {userName}
        </div>

        <p className="text-sm font-semibold text-[var(--mq-text-muted)] max-w-xl mx-auto leading-relaxed">
          has completed the Master Quest computational thinking journey,
          conquering{' '}
          <strong className="text-[var(--mq-text)]">
            {solvedCount} challenges
          </strong>{' '}
          and{' '}
          <strong className="text-[var(--mq-text)]">
            {builtProjectsCount} projects
          </strong>
          , earning the rank of <strong className="text-[var(--mq-text)]">Coding Legend</strong>.
        </p>

        <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto pt-3 border-t border-[var(--mq-border)] text-xs font-bold">
          <div>
            <div className="text-[var(--mq-text-muted)] uppercase text-[10px]">
              Total XP
            </div>
            <div className="text-sm font-black mt-0.5">
              {totalXp.toLocaleString()} XP
            </div>
          </div>
          <div>
            <div className="text-[var(--mq-text-muted)] uppercase text-[10px]">
              Status
            </div>
            <div className="text-sm font-black mt-0.5 text-[#58CC02]">
              {unlocked ? 'Verified Legend' : 'In Progress'}
            </div>
          </div>
          <div>
            <div className="text-[var(--mq-text-muted)] uppercase text-[10px]">
              Date
            </div>
            <div className="text-sm font-black mt-0.5">{todayLabel}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
