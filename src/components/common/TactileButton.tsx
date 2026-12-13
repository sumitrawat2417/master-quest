import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type TactileVariant =
  | 'green'
  | 'blue'
  | 'amber'
  | 'purple'
  | 'crimson'
  | 'neutral';

interface TactileButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: TactileVariant;
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
}

const VARIANT_CLASSES: Record<TactileVariant, string> = {
  green:
    'bg-[#58CC02] hover:bg-[#61E002] text-white border-b-4 border-[#46A302] active:border-b-0',
  blue:
    'bg-[#1CB0F6] hover:bg-[#2EC0FF] text-white border-b-4 border-[#148BC4] active:border-b-0',
  amber:
    'bg-[#FF9600] hover:bg-[#FFA726] text-white border-b-4 border-[#CC7800] active:border-b-0',
  purple:
    'bg-[#CE82FF] hover:bg-[#D899FF] text-white border-b-4 border-[#A556DB] active:border-b-0',
  crimson:
    'bg-[#FF4B4B] hover:bg-[#FF6161] text-white border-b-4 border-[#CC3232] active:border-b-0',
  neutral:
    'bg-[var(--mq-surface)] hover:bg-[var(--mq-surface-muted)] text-[var(--mq-text)] border-2 border-[var(--mq-border-strong)] border-b-4 active:border-b-2',
};

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'px-3.5 py-2 text-xs rounded-xl',
  md: 'px-5 py-2.5 text-sm rounded-2xl',
  lg: 'px-6 py-3.5 text-base rounded-2xl',
};

export function TactileButton({
  variant = 'green',
  size = 'md',
  className = '',
  children,
  ...props
}: TactileButtonProps) {
  return (
    <button
      {...props}
      className={`mq-btn-3d inline-flex items-center justify-center gap-2 font-extrabold tracking-wide cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
    >
      {children}
    </button>
  );
}
