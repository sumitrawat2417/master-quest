import type { LucideIcon } from 'lucide-react';
import {
  ArrowLeftRight,
  Award,
  BookOpen,
  Bug,
  Castle,
  Check,
  ChevronRight,
  Code2,
  Compass,
  Crosshair,
  Crown,
  Flame,
  Gauge,
  Gem,
  Hammer,
  LifeBuoy,
  Lock,
  Map,
  Moon,
  Play,
  RotateCcw,
  ScrollText,
  Search,
  Settings,
  Shield,
  Snowflake,
  Sparkles,
  Sprout,
  Star,
  Sun,
  Terminal,
  Timer,
  Trophy,
  Unlock,
  Wand2,
  Zap,
} from 'lucide-react';

const ICON_REGISTRY: Record<string, LucideIcon> = {
  ArrowLeftRight,
  Award,
  BookOpen,
  Bug,
  Castle,
  Check,
  ChevronRight,
  Code2,
  Compass,
  Crosshair,
  Crown,
  Flame,
  Gauge,
  Gem,
  Hammer,
  LifeBuoy,
  Lock,
  Map,
  Moon,
  Play,
  RotateCcw,
  ScrollText,
  Search,
  Settings,
  Shield,
  Snowflake,
  Sparkles,
  Sprout,
  Star,
  Sun,
  Terminal,
  Timer,
  Trophy,
  Unlock,
  Wand2,
  Zap,
};

interface QuestIconProps {
  name: string;
  className?: string;
  strokeWidth?: number;
}

export function QuestIcon({
  name,
  className = 'w-5 h-5',
  strokeWidth = 2.25,
}: QuestIconProps) {
  const IconComponent = ICON_REGISTRY[name] ?? Sparkles;
  return <IconComponent className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
}
