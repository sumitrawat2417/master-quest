export type ColorToken = 'green' | 'amber' | 'blue' | 'purple' | 'crimson';

export interface Phase {
  phase: number;
  title: string;
  tagline: string;
  theme: string;
  colorToken: ColorToken;
  icon: string;
  dayStart: number;
  dayEnd: number;
}

export interface QuestionSolutions {
  python: string;
  c?: string;
}

export interface Question {
  id: string;
  number: number;
  day: number;
  dayIndex: number;
  title: string;
  difficultyStars: 1 | 2 | 3 | 4 | 5;
  difficultyLabel: string;
  xp: number;
  promptMarkdown: string;
  exampleOutput: string | null;
  hints: string[];
  solutions: QuestionSolutions;
  explanationMarkdown: string;
}

export interface DayLesson {
  day: number;
  phase: number;
  phaseTitle: string;
  title: string;
  subtitle: string;
  totalXp: number;
  hasCVersion: boolean;
  conceptCornerMarkdown: string;
  questions: Question[];
  completionMessage: string;
}

export interface CurriculumMeta {
  appName: string;
  totalDays: number;
  totalQuestions: number;
  totalProjects: number;
  totalQuestionXp: number;
  totalProjectXp: number;
  totalXp: number;
}

export interface CurriculumData {
  meta: CurriculumMeta;
  phases: Phase[];
  days: DayLesson[];
}

export interface Project {
  id: string;
  number: number;
  phase: number;
  afterDay: number;
  level: string;
  title: string;
  estimatedTime: string;
  xp: number;
  missionMarkdown: string;
  requirements: string[];
  starterSolutionPython: string;
  howItWorksMarkdown: string;
  levelUpChallengesMarkdown: string;
  levelUpChallenges: string[];
}

export interface ProjectsData {
  projects: Project[];
}

export interface ArmorySection {
  id: string;
  title: string;
  category: string;
  icon: string;
  markdown: string;
}

export interface ArmoryData {
  sections: ArmorySection[];
  goldenRulesMarkdown: string;
  stuckLadderMarkdown: string;
}

export type QuestionCardState =
  | 'UNSOLVED'
  | 'HINT_VIEWED'
  | 'SOLUTION_REVEALED'
  | 'COMPLETED';

export type QuestionStatus = 'solved_solo' | 'solved_with_hints';

export interface CompletedQuestionRecord {
  status: QuestionStatus;
  xpEarned: number;
  completedAt: string;
  needsReview: boolean;
}

export interface DayReviewRecord {
  conceptRead: boolean;
  confidence: number | null;
  learnedNote: string;
  completedAt?: string;
}

export interface CompletedProjectRecord {
  built: boolean;
  extended: boolean;
  xpEarned: number;
  checkedRequirements: number[];
  checkedChallenges: number[];
  completedAt?: string;
}

export interface SavedQuestionCode {
  code: string;
  language: 'python' | 'c';
  updatedAt: string;
}

export type ThemeMode = 'light' | 'dark';
export type UnlockMode = 'guided' | 'free';

export interface UserSettings {
  theme: ThemeMode;
  unlockMode: UnlockMode;
  copyCoachEnabled: boolean;
  weekendFreezeEnabled: boolean;
}

export interface UserState {
  userName: string;
  totalXp: number;
  bonusXp: number;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  weekendFreezeUsedWeek: string | null;
  completedQuestions: Record<string, CompletedQuestionRecord>;
  bookmarkedQuestions: string[];
  questionCode: Record<string, SavedQuestionCode>;
  dayReviews: Record<string, DayReviewRecord>;
  completedProjects: Record<string, CompletedProjectRecord>;
  reviewBonusCount: number;
  settings: UserSettings;
}

export interface RankDefinition {
  name: string;
  minXp: number;
  milestone: string;
  icon: string;
  color: string;
}

export interface RankProgress {
  currentRank: RankDefinition;
  nextRank: RankDefinition | null;
  progressPercent: number;
  xpToNext: number;
  isMaxRank: boolean;
}
