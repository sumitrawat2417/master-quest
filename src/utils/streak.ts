export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function diffDays(earlierKey: string, laterKey: string): number {
  const a = parseDateKey(earlierKey);
  const b = parseDateKey(laterKey);
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((b.getTime() - a.getTime()) / msPerDay);
}

function getIsoWeekKey(date: Date): string {
  const copy = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = copy.getUTCDay() || 7;
  copy.setUTCDate(copy.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(copy.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((copy.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${copy.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

function areMissedDaysOnlyWeekend(earlierKey: string, gap: number): boolean {
  const start = parseDateKey(earlierKey);
  for (let offset = 1; offset < gap; offset++) {
    const missed = new Date(start);
    missed.setDate(start.getDate() + offset);
    const dow = missed.getDay(); // 0 = Sun, 6 = Sat
    if (dow !== 0 && dow !== 6) {
      return false;
    }
  }
  return true;
}

export interface StreakUpdateInput {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  weekendFreezeUsedWeek: string | null;
  weekendFreezeEnabled: boolean;
  todayKey?: string;
}

export interface StreakUpdateResult {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string;
  weekendFreezeUsedWeek: string | null;
  freezeConsumed: boolean;
}

export function applyDailyActivity(input: StreakUpdateInput): StreakUpdateResult {
  const todayKey = input.todayKey ?? getLocalDateKey();
  const { lastActiveDate, weekendFreezeEnabled, weekendFreezeUsedWeek } = input;

  if (!lastActiveDate) {
    return {
      currentStreak: 1,
      longestStreak: Math.max(1, input.longestStreak),
      lastActiveDate: todayKey,
      weekendFreezeUsedWeek,
      freezeConsumed: false,
    };
  }

  const gap = diffDays(lastActiveDate, todayKey);

  if (gap <= 0) {
    return {
      currentStreak: Math.max(1, input.currentStreak),
      longestStreak: Math.max(input.longestStreak, Math.max(1, input.currentStreak)),
      lastActiveDate: todayKey,
      weekendFreezeUsedWeek,
      freezeConsumed: false,
    };
  }

  if (gap === 1) {
    const nextStreak = input.currentStreak + 1;
    return {
      currentStreak: nextStreak,
      longestStreak: Math.max(input.longestStreak, nextStreak),
      lastActiveDate: todayKey,
      weekendFreezeUsedWeek,
      freezeConsumed: false,
    };
  }

  // Weekend Freeze covers missed Saturday/Sunday (gap 2 or 3 when only Sat/Sun missed)
  const currentWeek = getIsoWeekKey(parseDateKey(todayKey));
  if (
    weekendFreezeEnabled &&
    gap <= 3 &&
    weekendFreezeUsedWeek !== currentWeek &&
    areMissedDaysOnlyWeekend(lastActiveDate, gap)
  ) {
    const nextStreak = input.currentStreak + 1;
    return {
      currentStreak: nextStreak,
      longestStreak: Math.max(input.longestStreak, nextStreak),
      lastActiveDate: todayKey,
      weekendFreezeUsedWeek: currentWeek,
      freezeConsumed: true,
    };
  }

  return {
    currentStreak: 1,
    longestStreak: Math.max(input.longestStreak, 1),
    lastActiveDate: todayKey,
    weekendFreezeUsedWeek,
    freezeConsumed: false,
  };
}
