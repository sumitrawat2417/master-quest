import type { RankDefinition, RankProgress } from '../types/quest';

export const RANKS: RankDefinition[] = [
  {
    name: 'Curious Newbie',
    minXp: 0,
    milestone: 'Day 1 Start',
    icon: 'Compass',
    color: '#58CC02',
  },
  {
    name: 'Code Apprentice',
    minXp: 600,
    milestone: 'End of Day 6',
    icon: 'ScrollText',
    color: '#CD7F32',
  },
  {
    name: 'Logic Knight',
    minXp: 1450,
    milestone: 'End of Day 12',
    icon: 'Shield',
    color: '#64748B',
  },
  {
    name: 'Algorithm Ranger',
    minXp: 3100,
    milestone: 'End of Day 22',
    icon: 'Crosshair',
    color: '#1CB0F6',
  },
  {
    name: 'Data Structure Sage',
    minXp: 5050,
    milestone: 'End of Day 30',
    icon: 'Gem',
    color: '#10B981',
  },
  {
    name: 'Code Wizard',
    minXp: 7200,
    milestone: 'End of Day 36',
    icon: 'Wand2',
    color: '#CE82FF',
  },
  {
    name: 'Coding Legend',
    minXp: 9200,
    milestone: 'Day 40 + Projects',
    icon: 'Crown',
    color: '#FFC800',
  },
];

export const CERTIFICATE_UNLOCK_XP = 9200;

export function getRankInfo(currentXp: number): RankProgress {
  const safeXp = Math.max(0, currentXp);
  let currentRank = RANKS[0];
  let nextRank: RankDefinition | null = RANKS[1] ?? null;

  for (let i = 0; i < RANKS.length; i++) {
    if (safeXp >= RANKS[i].minXp) {
      currentRank = RANKS[i];
      nextRank = RANKS[i + 1] ?? null;
    }
  }

  const progressPercent = nextRank
    ? Math.min(
        100,
        Math.round(
          ((safeXp - currentRank.minXp) / (nextRank.minXp - currentRank.minXp)) *
            100
        )
      )
    : 100;

  const xpToNext = nextRank ? Math.max(0, nextRank.minXp - safeXp) : 0;

  return {
    currentRank,
    nextRank,
    progressPercent,
    xpToNext,
    isMaxRank: nextRank === null,
  };
}
