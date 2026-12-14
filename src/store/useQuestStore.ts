import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type {
  CompletedProjectRecord,
  CompletedQuestionRecord,
  DayReviewRecord,
  Project,
  Question,
  SavedQuestionCode,
  UserSettings,
  UserState,
} from '../types/quest';
import { applyDailyActivity, getLocalDateKey } from '../utils/streak';

export const STORAGE_KEY = 'master-quest-storage-v1';
export const WEEKEND_REVIEW_BONUS_XP = 25;

export function createDefaultSettings(): UserSettings {
  return {
    theme: 'light',
    unlockMode: 'guided',
    copyCoachEnabled: true,
    weekendFreezeEnabled: true,
  };
}

export function createInitialUserState(): UserState {
  return {
    userName: 'Adventurer',
    totalXp: 0,
    bonusXp: 0,
    currentStreak: 0,
    longestStreak: 0,
    lastActiveDate: null,
    weekendFreezeUsedWeek: null,
    completedQuestions: {},
    bookmarkedQuestions: [],
    questionCode: {},
    dayReviews: {},
    completedProjects: {},
    reviewBonusCount: 0,
    settings: createDefaultSettings(),
  };
}

export function computeTotalXp(
  completedQuestions: Record<string, CompletedQuestionRecord>,
  completedProjects: Record<string, CompletedProjectRecord>,
  bonusXp: number
): number {
  const questionXp = Object.values(completedQuestions).reduce(
    (sum, item) => sum + item.xpEarned,
    0
  );
  const projectXp = Object.values(completedProjects).reduce(
    (sum, item) => sum + (item.built ? item.xpEarned : 0),
    0
  );
  return questionXp + projectXp + Math.max(0, bonusXp);
}

export function migrateUserState(persisted: unknown): UserState {
  const defaults = createInitialUserState();
  if (!persisted || typeof persisted !== 'object') {
    return defaults;
  }
  const raw = persisted as Partial<UserState>;
  const completedQuestions =
    raw.completedQuestions && typeof raw.completedQuestions === 'object'
      ? raw.completedQuestions
      : {};
  const completedProjects =
    raw.completedProjects && typeof raw.completedProjects === 'object'
      ? raw.completedProjects
      : {};
  const bonusXp = typeof raw.bonusXp === 'number' ? raw.bonusXp : 0;

  return {
    userName:
      typeof raw.userName === 'string' && raw.userName.trim()
        ? raw.userName
        : defaults.userName,
    bonusXp,
    totalXp: computeTotalXp(completedQuestions, completedProjects, bonusXp),
    currentStreak:
      typeof raw.currentStreak === 'number' ? raw.currentStreak : 0,
    longestStreak:
      typeof raw.longestStreak === 'number' ? raw.longestStreak : 0,
    lastActiveDate:
      typeof raw.lastActiveDate === 'string' ? raw.lastActiveDate : null,
    weekendFreezeUsedWeek:
      typeof raw.weekendFreezeUsedWeek === 'string'
        ? raw.weekendFreezeUsedWeek
        : null,
    completedQuestions,
    bookmarkedQuestions: Array.isArray(raw.bookmarkedQuestions)
      ? raw.bookmarkedQuestions
      : [],
    questionCode:
      raw.questionCode && typeof raw.questionCode === 'object'
        ? raw.questionCode
        : {},
    dayReviews:
      raw.dayReviews && typeof raw.dayReviews === 'object'
        ? raw.dayReviews
        : {},
    completedProjects,
    reviewBonusCount:
      typeof raw.reviewBonusCount === 'number' ? raw.reviewBonusCount : 0,
    settings: {
      ...defaults.settings,
      ...(raw.settings && typeof raw.settings === 'object' ? raw.settings : {}),
    },
  };
}

export interface QuestStore extends UserState {
  setUserName: (name: string) => void;
  updateSettings: (partial: Partial<UserSettings>) => void;
  markConceptRead: (dayNumber: number, dateKey?: string) => void;
  completeQuestion: (
    question: Question,
    mode: 'solo' | 'with_help',
    dateKey?: string
  ) => { xpGained: number };
  toggleBookmark: (questionId: string) => void;
  saveQuestionCode: (
    questionId: string,
    code: string,
    language?: 'python' | 'c'
  ) => void;
  setDayReflection: (
    dayNumber: number,
    confidence: number | null,
    learnedNote: string,
    dateKey?: string
  ) => void;
  toggleProjectRequirement: (projectId: string, reqIndex: number) => void;
  toggleProjectChallenge: (projectId: string, challengeIndex: number) => void;
  markProjectBuilt: (
    project: Project,
    dateKey?: string
  ) => { xpGained: number };
  completeWeekendReviewQuestion: (questionId: string) => void;
  claimWeekendReviewBonus: (dateKey?: string) => void;
  exportProgressJson: () => string;
  importProgressJson: (rawJson: string) => { ok: boolean; error?: string };
  resetProgress: () => void;
}

function withDailyStreak(state: UserState, dateKey?: string) {
  return applyDailyActivity({
    currentStreak: state.currentStreak,
    longestStreak: state.longestStreak,
    lastActiveDate: state.lastActiveDate,
    weekendFreezeUsedWeek: state.weekendFreezeUsedWeek,
    weekendFreezeEnabled: state.settings.weekendFreezeEnabled,
    todayKey: dateKey,
  });
}

export const useQuestStore = create<QuestStore>()(
  persist(
    (set, get) => ({
      ...createInitialUserState(),

      setUserName: (name) => {
        const trimmed = name.trim();
        set({ userName: trimmed || 'Adventurer' });
      },

      updateSettings: (partial) => {
        set((state) => ({
          settings: { ...state.settings, ...partial },
        }));
      },

      markConceptRead: (dayNumber, dateKey) => {
        set((state) => {
          const key = String(dayNumber);
          const existing: DayReviewRecord = state.dayReviews[key] ?? {
            conceptRead: false,
            confidence: null,
            learnedNote: '',
          };
          const streak = withDailyStreak(state, dateKey);
          return {
            ...streak,
            dayReviews: {
              ...state.dayReviews,
              [key]: {
                ...existing,
                conceptRead: true,
              },
            },
          };
        });
      },

      completeQuestion: (question, mode, dateKey) => {
        const state = get();
        const todayKey = dateKey ?? getLocalDateKey();
        const prev = state.completedQuestions[question.id];
        const xpGained = prev ? 0 : question.xp;

        const nextStatus =
          mode === 'solo' ? 'solved_solo' : 'solved_with_hints';
        const nextRecord: CompletedQuestionRecord = {
          status:
            prev?.status === 'solved_solo' && mode === 'with_help'
              ? 'solved_solo'
              : nextStatus,
          xpEarned: prev ? prev.xpEarned : question.xp,
          completedAt: prev?.completedAt ?? todayKey,
          needsReview:
            mode === 'with_help'
              ? prev?.status === 'solved_solo'
                ? false
                : true
              : false,
        };

        const nextCompleted = {
          ...state.completedQuestions,
          [question.id]: nextRecord,
        };

        const streak = withDailyStreak(state, todayKey);
        const totalXp = computeTotalXp(
          nextCompleted,
          state.completedProjects,
          state.bonusXp
        );

        set({
          ...streak,
          completedQuestions: nextCompleted,
          totalXp,
        });

        return { xpGained };
      },

      toggleBookmark: (questionId) => {
        set((state) => {
          const exists = state.bookmarkedQuestions.includes(questionId);
          return {
            bookmarkedQuestions: exists
              ? state.bookmarkedQuestions.filter((id) => id !== questionId)
              : [...state.bookmarkedQuestions, questionId],
          };
        });
      },

      saveQuestionCode: (questionId, code, language = 'python') => {
        set((state) => {
          const nextMap = { ...state.questionCode };
          if (code.length === 0) {
            delete nextMap[questionId];
          } else {
            const record: SavedQuestionCode = {
              code,
              language,
              updatedAt: new Date().toISOString(),
            };
            nextMap[questionId] = record;
          }
          return { questionCode: nextMap };
        });
      },

      setDayReflection: (dayNumber, confidence, learnedNote, dateKey) => {
        set((state) => {
          const key = String(dayNumber);
          const todayKey = dateKey ?? getLocalDateKey();
          const existing: DayReviewRecord = state.dayReviews[key] ?? {
            conceptRead: true,
            confidence: null,
            learnedNote: '',
          };
          const streak = withDailyStreak(state, todayKey);
          return {
            ...streak,
            dayReviews: {
              ...state.dayReviews,
              [key]: {
                ...existing,
                confidence,
                learnedNote,
                completedAt: existing.completedAt ?? todayKey,
              },
            },
          };
        });
      },

      toggleProjectRequirement: (projectId, reqIndex) => {
        set((state) => {
          const existing: CompletedProjectRecord = state.completedProjects[
            projectId
          ] ?? {
            built: false,
            extended: false,
            xpEarned: 0,
            checkedRequirements: [],
            checkedChallenges: [],
          };
          const exists = existing.checkedRequirements.includes(reqIndex);
          const nextReqs = exists
            ? existing.checkedRequirements.filter((i) => i !== reqIndex)
            : [...existing.checkedRequirements, reqIndex].sort((a, b) => a - b);

          return {
            completedProjects: {
              ...state.completedProjects,
              [projectId]: {
                ...existing,
                checkedRequirements: nextReqs,
              },
            },
          };
        });
      },

      toggleProjectChallenge: (projectId, challengeIndex) => {
        set((state) => {
          const existing: CompletedProjectRecord = state.completedProjects[
            projectId
          ] ?? {
            built: false,
            extended: false,
            xpEarned: 0,
            checkedRequirements: [],
            checkedChallenges: [],
          };
          const exists = existing.checkedChallenges.includes(challengeIndex);
          const nextChallenges = exists
            ? existing.checkedChallenges.filter((i) => i !== challengeIndex)
            : [...existing.checkedChallenges, challengeIndex].sort(
                (a, b) => a - b
              );

          return {
            completedProjects: {
              ...state.completedProjects,
              [projectId]: {
                ...existing,
                extended: nextChallenges.length > 0,
                checkedChallenges: nextChallenges,
              },
            },
          };
        });
      },

      markProjectBuilt: (project, dateKey) => {
        const state = get();
        const todayKey = dateKey ?? getLocalDateKey();
        const existing = state.completedProjects[project.id];
        const xpGained = existing?.built ? 0 : project.xp;

        const nextRecord: CompletedProjectRecord = {
          built: true,
          extended: (existing?.checkedChallenges.length ?? 0) > 0,
          xpEarned: project.xp,
          checkedRequirements:
            existing?.checkedRequirements.length
              ? existing.checkedRequirements
              : project.requirements.map((_, i) => i),
          checkedChallenges: existing?.checkedChallenges ?? [],
          completedAt: existing?.completedAt ?? todayKey,
        };

        const nextProjects = {
          ...state.completedProjects,
          [project.id]: nextRecord,
        };

        const streak = withDailyStreak(state, todayKey);
        const totalXp = computeTotalXp(
          state.completedQuestions,
          nextProjects,
          state.bonusXp
        );

        set({
          ...streak,
          completedProjects: nextProjects,
          totalXp,
        });

        return { xpGained };
      },

      completeWeekendReviewQuestion: (questionId) => {
        set((state) => {
          const existing = state.completedQuestions[questionId];
          if (!existing) return state;
          return {
            completedQuestions: {
              ...state.completedQuestions,
              [questionId]: {
                ...existing,
                needsReview: false,
              },
            },
          };
        });
      },

      claimWeekendReviewBonus: (dateKey) => {
        set((state) => {
          const nextBonus = state.bonusXp + WEEKEND_REVIEW_BONUS_XP;
          const streak = withDailyStreak(state, dateKey);
          const totalXp = computeTotalXp(
            state.completedQuestions,
            state.completedProjects,
            nextBonus
          );
          return {
            ...streak,
            bonusXp: nextBonus,
            reviewBonusCount: state.reviewBonusCount + 1,
            totalXp,
          };
        });
      },

      exportProgressJson: () => {
        const s = get();
        const payload: UserState = {
          userName: s.userName,
          totalXp: s.totalXp,
          bonusXp: s.bonusXp,
          currentStreak: s.currentStreak,
          longestStreak: s.longestStreak,
          lastActiveDate: s.lastActiveDate,
          weekendFreezeUsedWeek: s.weekendFreezeUsedWeek,
          completedQuestions: s.completedQuestions,
          bookmarkedQuestions: s.bookmarkedQuestions,
          questionCode: s.questionCode,
          dayReviews: s.dayReviews,
          completedProjects: s.completedProjects,
          reviewBonusCount: s.reviewBonusCount,
          settings: s.settings,
        };
        return JSON.stringify(payload, null, 2);
      },

      importProgressJson: (rawJson) => {
        try {
          const parsed = JSON.parse(rawJson) as Partial<UserState>;
          if (
            !parsed ||
            typeof parsed !== 'object' ||
            typeof parsed.completedQuestions !== 'object' ||
            typeof parsed.dayReviews !== 'object' ||
            typeof parsed.completedProjects !== 'object'
          ) {
            return {
              ok: false,
              error: 'Invalid backup file: missing Master Quest progress fields.',
            };
          }

          const defaults = createInitialUserState();
          const completedQuestions = parsed.completedQuestions ?? {};
          const completedProjects = parsed.completedProjects ?? {};
          const bonusXp = typeof parsed.bonusXp === 'number' ? parsed.bonusXp : 0;

          set({
            userName:
              typeof parsed.userName === 'string' && parsed.userName.trim()
                ? parsed.userName.trim()
                : defaults.userName,
            bonusXp,
            totalXp: computeTotalXp(
              completedQuestions,
              completedProjects,
              bonusXp
            ),
            currentStreak:
              typeof parsed.currentStreak === 'number' ? parsed.currentStreak : 0,
            longestStreak:
              typeof parsed.longestStreak === 'number' ? parsed.longestStreak : 0,
            lastActiveDate:
              typeof parsed.lastActiveDate === 'string'
                ? parsed.lastActiveDate
                : null,
            weekendFreezeUsedWeek:
              typeof parsed.weekendFreezeUsedWeek === 'string'
                ? parsed.weekendFreezeUsedWeek
                : null,
            completedQuestions,
            bookmarkedQuestions: Array.isArray(parsed.bookmarkedQuestions)
              ? parsed.bookmarkedQuestions
              : [],
            questionCode:
              parsed.questionCode && typeof parsed.questionCode === 'object'
                ? parsed.questionCode
                : {},
            dayReviews: parsed.dayReviews ?? {},
            completedProjects,
            reviewBonusCount:
              typeof parsed.reviewBonusCount === 'number'
                ? parsed.reviewBonusCount
                : 0,
            settings: {
              ...defaults.settings,
              ...(parsed.settings ?? {}),
            },
          });
          return { ok: true };
        } catch {
          return { ok: false, error: 'Could not parse JSON backup file.' };
        }
      },

      resetProgress: () => {
        set(createInitialUserState());
      },
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      version: 2,
      migrate: (persistedState) => migrateUserState(persistedState),
    }
  )
);
