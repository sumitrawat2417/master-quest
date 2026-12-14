import { beforeEach, describe, expect, it } from 'vitest';
import { curriculum, getDayByNumber, getProjectById } from '../data';
import {
  WEEKEND_REVIEW_BONUS_XP,
  migrateUserState,
  useQuestStore,
} from '../store/useQuestStore';
import { isDayUnlocked, isProjectUnlocked } from '../utils/progression';
import { getRankInfo } from '../utils/ranks';
import { getReviewPool, pickWeekendReviewDeck } from '../utils/spacedRepetition';
import { applyDailyActivity } from '../utils/streak';

describe('Rank Ladder', () => {
  it('computes initial, intermediate, and legend ranks accurately', () => {
    const start = getRankInfo(0);
    expect(start.currentRank.name).toBe('Curious Newbie');
    expect(start.nextRank?.name).toBe('Code Apprentice');
    expect(start.progressPercent).toBe(0);
    expect(start.xpToNext).toBe(600);

    const knight = getRankInfo(1450);
    expect(knight.currentRank.name).toBe('Logic Knight');
    expect(knight.nextRank?.name).toBe('Algorithm Ranger');

    const legend = getRankInfo(9710);
    expect(legend.currentRank.name).toBe('Coding Legend');
    expect(legend.isMaxRank).toBe(true);
    expect(legend.progressPercent).toBe(100);
    expect(legend.xpToNext).toBe(0);
  });
});

describe('Streak & Weekend Freeze', () => {
  it('starts streak at 1, keeps same-day unchanged, and increments consecutive days', () => {
    const day1 = applyDailyActivity({
      currentStreak: 0,
      longestStreak: 0,
      lastActiveDate: null,
      weekendFreezeUsedWeek: null,
      weekendFreezeEnabled: true,
      todayKey: '2026-12-11', // Friday
    });
    expect(day1.currentStreak).toBe(1);

    const sameDay = applyDailyActivity({
      ...day1,
      weekendFreezeEnabled: true,
      todayKey: '2026-12-11',
    });
    expect(sameDay.currentStreak).toBe(1);

    const nextDay = applyDailyActivity({
      ...sameDay,
      weekendFreezeEnabled: true,
      todayKey: '2026-12-12', // Saturday
    });
    expect(nextDay.currentStreak).toBe(2);
  });

  it('preserves streak across missed Saturday/Sunday when Weekend Freeze is enabled', () => {
    // Active Friday 2026-12-11, skipped Sat/Sun, returned Monday 2026-12-14
    const monday = applyDailyActivity({
      currentStreak: 5,
      longestStreak: 5,
      lastActiveDate: '2026-12-11',
      weekendFreezeUsedWeek: null,
      weekendFreezeEnabled: true,
      todayKey: '2026-12-14',
    });
    expect(monday.currentStreak).toBe(6);
    expect(monday.freezeConsumed).toBe(true);
    expect(monday.weekendFreezeUsedWeek).toBeTruthy();
  });

  it('resets streak when missing a weekday', () => {
    // Active Monday 2026-12-07, skipped Tuesday, returned Wednesday 2026-12-09
    const wed = applyDailyActivity({
      currentStreak: 5,
      longestStreak: 5,
      lastActiveDate: '2026-12-07',
      weekendFreezeUsedWeek: null,
      weekendFreezeEnabled: true,
      todayKey: '2026-12-09',
    });
    expect(wed.currentStreak).toBe(1);
    expect(wed.longestStreak).toBe(5);
    expect(wed.freezeConsumed).toBe(false);
  });
});

describe('Progression & Spaced Repetition', () => {
  beforeEach(() => {
    localStorage.clear();
    useQuestStore.getState().resetProgress();
  });

  it('unlocks Day 2 after sufficient Day 1 progress in guided mode, or immediately in free mode', () => {
    const day1 = getDayByNumber(1)!;
    expect(isDayUnlocked(1, curriculum.days, useQuestStore.getState())).toBe(true);
    expect(isDayUnlocked(2, curriculum.days, useQuestStore.getState())).toBe(false);

    useQuestStore.getState().markConceptRead(1, '2026-12-13');
    useQuestStore.getState().completeQuestion(day1.questions[0], 'solo', '2026-12-13');
    expect(isDayUnlocked(2, curriculum.days, useQuestStore.getState())).toBe(true);

    useQuestStore.getState().resetProgress();
    useQuestStore.getState().updateSettings({ unlockMode: 'free' });
    expect(isDayUnlocked(40, curriculum.days, useQuestStore.getState())).toBe(true);
    expect(
      isProjectUnlocked(getProjectById('P16')!, curriculum.days, useQuestStore.getState())
    ).toBe(true);
  });

  it('queues flagged or low-confidence questions into the Weekend Review deck', () => {
    const day1 = getDayByNumber(1)!;
    const day2 = getDayByNumber(2)!;
    const store = useQuestStore.getState();

    store.completeQuestion(day1.questions[0], 'with_help', '2026-12-13');
    store.completeQuestion(day1.questions[1], 'solo', '2026-12-13');
    store.completeQuestion(day2.questions[0], 'solo', '2026-12-13');
    store.setDayReflection(2, 2, 'Need more practice with input parsing', '2026-12-13');

    const pool = getReviewPool(curriculum, useQuestStore.getState());
    expect(pool.map((item) => item.question.id)).toEqual(['Q1', 'Q6']);

    const deck = pickWeekendReviewDeck(curriculum, useQuestStore.getState(), 3);
    expect(deck).toHaveLength(2);
    expect(deck[0].reason).toBe('needs_review');
  });
});

describe('QuestStore Actions & Backup', () => {
  beforeEach(() => {
    localStorage.clear();
    useQuestStore.getState().resetProgress();
  });

  it('awards XP idempotently for questions and projects, plus weekend review bonus', () => {
    const day1 = getDayByNumber(1)!;
    const q1 = day1.questions[0];
    const p1 = getProjectById('P1')!;

    const first = useQuestStore.getState().completeQuestion(q1, 'with_help', '2026-12-13');
    expect(first.xpGained).toBe(10);
    expect(useQuestStore.getState().completedQuestions[q1.id].needsReview).toBe(true);

    // Re-solving solo upgrades needsReview without double-awarding XP
    const second = useQuestStore.getState().completeQuestion(q1, 'solo', '2026-12-13');
    expect(second.xpGained).toBe(0);
    expect(useQuestStore.getState().totalXp).toBe(10);
    expect(useQuestStore.getState().completedQuestions[q1.id].needsReview).toBe(false);

    useQuestStore.getState().toggleProjectRequirement(p1.id, 0);
    useQuestStore.getState().toggleProjectChallenge(p1.id, 0);
    const projRes = useQuestStore.getState().markProjectBuilt(p1, '2026-12-13');
    expect(projRes.xpGained).toBe(100);
    expect(useQuestStore.getState().completedProjects[p1.id].extended).toBe(true);
    expect(useQuestStore.getState().totalXp).toBe(110);

    useQuestStore.getState().claimWeekendReviewBonus('2026-12-13');
    expect(useQuestStore.getState().totalXp).toBe(110 + WEEKEND_REVIEW_BONUS_XP);
  });

  it('exports and imports JSON progress safely and rejects malformed backups', () => {
    const day1 = getDayByNumber(1)!;
    useQuestStore.getState().setUserName('Sumit');
    useQuestStore.getState().completeQuestion(day1.questions[0], 'solo', '2026-12-13');
    useQuestStore
      .getState()
      .saveQuestionCode('Q1', 'print("Hello, World!")', 'python');

    const exported = useQuestStore.getState().exportProgressJson();
    useQuestStore.getState().resetProgress();
    expect(useQuestStore.getState().totalXp).toBe(0);
    expect(useQuestStore.getState().questionCode['Q1']).toBeUndefined();

    const bad = useQuestStore.getState().importProgressJson('{"invalid": true}');
    expect(bad.ok).toBe(false);

    const good = useQuestStore.getState().importProgressJson(exported);
    expect(good.ok).toBe(true);
    expect(useQuestStore.getState().userName).toBe('Sumit');
    expect(useQuestStore.getState().totalXp).toBe(10);
    expect(useQuestStore.getState().questionCode['Q1']?.code).toBe(
      'print("Hello, World!")'
    );

    // Clearing code removes the entry cleanly
    useQuestStore.getState().saveQuestionCode('Q1', '', 'python');
    expect(useQuestStore.getState().questionCode['Q1']).toBeUndefined();
  });

  it('migrates v1 persisted state without questionCode seamlessly to v2', () => {
    const legacyV1State = {
      userName: 'Asha',
      totalXp: 10,
      currentStreak: 3,
      longestStreak: 3,
      lastActiveDate: '2026-12-13',
      completedQuestions: {
        Q1: {
          status: 'solved_solo',
          xpEarned: 10,
          completedAt: '2026-12-13',
          needsReview: false,
        },
      },
      dayReviews: {
        '1': { conceptRead: true, confidence: 5, learnedNote: 'Great!' },
      },
      completedProjects: {},
      settings: { theme: 'dark' },
    };

    const migrated = migrateUserState(legacyV1State);
    expect(migrated.userName).toBe('Asha');
    expect(migrated.totalXp).toBe(10);
    expect(migrated.questionCode).toEqual({});
    expect(migrated.bookmarkedQuestions).toEqual([]);
    expect(migrated.settings.theme).toBe('dark');
    expect(migrated.settings.copyCoachEnabled).toBe(true);
  });
});
