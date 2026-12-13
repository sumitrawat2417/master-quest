import { useNavigate } from 'react-router-dom';
import { QuestIcon } from '../components/common/QuestIcon';
import { TactileButton } from '../components/common/TactileButton';

interface PlaceholderPageProps {
  title: string;
  subtitle: string;
  icon: string;
  nextPartLabel: string;
}

export function PlaceholderPage({
  title,
  subtitle,
  icon,
  nextPartLabel,
}: PlaceholderPageProps) {
  const navigate = useNavigate();

  return (
    <div className="max-w-xl mx-auto py-12 text-center space-y-5">
      <div className="w-16 h-16 mx-auto rounded-3xl bg-[#1CB0F6]/15 border-2 border-[#1CB0F6]/40 flex items-center justify-center text-[#1CB0F6]">
        <QuestIcon name={icon} className="w-8 h-8" />
      </div>
      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF9600]/15 text-[#CC7800] dark:text-[#FFB347] text-xs font-black uppercase tracking-wider">
          <span>Scheduled for {nextPartLabel}</span>
        </div>
        <h1 className="text-2xl font-black">{title}</h1>
        <p className="text-sm font-semibold text-[var(--mq-text-muted)]">
          {subtitle}
        </p>
      </div>
      <div>
        <TactileButton variant="blue" onClick={() => navigate('/')}>
          <QuestIcon name="Map" className="w-4 h-4" />
          <span>Back to Quest Map</span>
        </TactileButton>
      </div>
    </div>
  );
}
