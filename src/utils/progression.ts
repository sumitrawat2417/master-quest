import type { DayLesson, Project, UserState } from '../types/quest';

export function getDayCompletedCount(
  day: DayLesson,
  completedQuestions: UserState['completedQuestions']
): number {
  return day.questions.reduce(
    (count, q) => (completedQuestions[q.id] ? count + 1 : count),
    0
  );
}

export function isDayCompleted(
  day: DayLesson,
  completedQuestions: UserState['completedQuestions']
): boolean {
  return day.questions.every((q) => Boolean(completedQuestions[q.id]));
}

export function isDayUnlocked(
  dayNumber: number,
  allDays: DayLesson[],
  userState: Pick<UserState, 'completedQuestions' | 'dayReviews' | 'settings'>
): boolean {
  if (userState.settings.unlockMode === 'free' || dayNumber <= 1) {
    return true;
  }

  const targetDay = allDays.find((d) => d.day === dayNumber);
  if (
    targetDay &&
    getDayCompletedCount(targetDay, userState.completedQuestions) > 0
  ) {
    return true;
  }

  const prevDay = allDays.find((d) => d.day === dayNumber - 1);
  if (!prevDay) return true;

  const prevCompleted = getDayCompletedCount(prevDay, userState.completedQuestions);
  const prevConceptRead = Boolean(
    userState.dayReviews[String(dayNumber - 1)]?.conceptRead
  );

  // Unlock next day after completing at least 3 challenges or reading concept + solving 1
  return prevCompleted >= 3 || (prevConceptRead && prevCompleted >= 1);
}

export function isProjectUnlocked(
  project: Project,
  allDays: DayLesson[],
  userState: Pick<
    UserState,
    'completedQuestions' | 'dayReviews' | 'completedProjects' | 'settings'
  >
): boolean {
  if (userState.settings.unlockMode === 'free') {
    return true;
  }
  if (userState.completedProjects[project.id]?.built) {
    return true;
  }
  const anchorDay = allDays.find((d) => d.day === project.afterDay);
  if (!anchorDay) return true;

  const anchorUnlocked = isDayUnlocked(project.afterDay, allDays, userState);
  const anchorProgress =
    getDayCompletedCount(anchorDay, userState.completedQuestions) >= 1;

  return anchorUnlocked && anchorProgress;
}
