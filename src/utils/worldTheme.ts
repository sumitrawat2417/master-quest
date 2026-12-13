import type { ColorToken } from '../types/quest';

export interface WorldPalette {
  bannerBg: string;
  bannerBorder: string;
  nodeBg: string;
  nodeBorder: string;
  nodeRing: string;
  badgeBg: string;
  badgeText: string;
  pillText: string;
  accentHex: string;
}

export const WORLD_PALETTES: Record<ColorToken, WorldPalette> = {
  green: {
    bannerBg: 'bg-[#58CC02]',
    bannerBorder: 'border-[#46A302]',
    nodeBg: 'bg-[#58CC02]',
    nodeBorder: 'border-[#46A302]',
    nodeRing: 'ring-[#58CC02]/30',
    badgeBg: 'bg-[#58CC02]/15',
    badgeText: 'text-[#46A302] dark:text-[#7CE826]',
    pillText: 'text-[#46A302]',
    accentHex: '#58CC02',
  },
  amber: {
    bannerBg: 'bg-[#FF9600]',
    bannerBorder: 'border-[#CC7800]',
    nodeBg: 'bg-[#FF9600]',
    nodeBorder: 'border-[#CC7800]',
    nodeRing: 'ring-[#FF9600]/30',
    badgeBg: 'bg-[#FF9600]/15',
    badgeText: 'text-[#CC7800] dark:text-[#FFB347]',
    pillText: 'text-[#CC7800]',
    accentHex: '#FF9600',
  },
  blue: {
    bannerBg: 'bg-[#1CB0F6]',
    bannerBorder: 'border-[#148BC4]',
    nodeBg: 'bg-[#1CB0F6]',
    nodeBorder: 'border-[#148BC4]',
    nodeRing: 'ring-[#1CB0F6]/30',
    badgeBg: 'bg-[#1CB0F6]/15',
    badgeText: 'text-[#148BC4] dark:text-[#57C9FF]',
    pillText: 'text-[#148BC4]',
    accentHex: '#1CB0F6',
  },
  purple: {
    bannerBg: 'bg-[#A556DB]',
    bannerBorder: 'border-[#833AB4]',
    nodeBg: 'bg-[#A556DB]',
    nodeBorder: 'border-[#833AB4]',
    nodeRing: 'ring-[#A556DB]/30',
    badgeBg: 'bg-[#A556DB]/15',
    badgeText: 'text-[#833AB4] dark:text-[#D899FF]',
    pillText: 'text-[#833AB4]',
    accentHex: '#A556DB',
  },
  crimson: {
    bannerBg: 'bg-[#FF4B4B]',
    bannerBorder: 'border-[#CC3232]',
    nodeBg: 'bg-[#FF4B4B]',
    nodeBorder: 'border-[#CC3232]',
    nodeRing: 'ring-[#FF4B4B]/30',
    badgeBg: 'bg-[#FF4B4B]/15',
    badgeText: 'text-[#CC3232] dark:text-[#FF7878]',
    pillText: 'text-[#CC3232]',
    accentHex: '#FF4B4B',
  },
};
