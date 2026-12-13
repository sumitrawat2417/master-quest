import type { CurriculumData, Question, UserState } from '../types/quest';

export interface ReviewItem {
  question: Question;
  reason: 'needs_review' | 'low_confidence' | 'bookmarked';
  dayConfidence: number | null;
}

export function getReviewPool(
  curriculumData: CurriculumData,
  userState: Pick<UserState, 'completedQuestions' | 'dayReviews' | 'bookmarkedQuestions'>
): ReviewItem[] {
  const pool: ReviewItem[] = [];
  const seen = new Set<string>();
  const bookmarkedSet = new Set(userState.bookmarkedQuestions);

  for (const day of curriculumData.days) {
    const dayReview = userState.dayReviews[String(day.day)];
    const dayConfidence = dayReview?.confidence ?? null;
    const isLowConfidence = dayConfidence !== null && dayConfidence <= 3;

    for (const question of day.questions) {
      const record = userState.completedQuestions[question.id];
      if (!record) continue;

      if (record.needsReview) {
        seen.add(question.id);
        pool.push({
          question,
          reason: 'needs_review',
          dayConfidence,
        });
      } else if (isLowConfidence) {
        seen.add(question.id);
        pool.push({
          question,
          reason: 'low_confidence',
          dayConfidence,
        });
      } else if (bookmarkedSet.has(question.id) && !seen.has(question.id)) {
        seen.add(question.id);
        pool.push({
          question,
          reason: 'bookmarked',
          dayConfidence,
        });
      }
    }
  }

  return pool;
}

export function pickWeekendReviewDeck(
  curriculumData: CurriculumData,
  userState: Pick<UserState, 'completedQuestions' | 'dayReviews' | 'bookmarkedQuestions'>,
  count = 3
): ReviewItem[] {
  const pool = getReviewPool(curriculumData, userState);
  const priorityWeight: Record<ReviewItem['reason'], number> = {
    needs_review: 0,
    low_confidence: 1,
    bookmarked: 2,
  };

  return [...pool]
    .sort((a, b) => {
      const pDiff = priorityWeight[a.reason] - priorityWeight[b.reason];
      if (pDiff !== 0) return pDiff;
      const confA = a.dayConfidence ?? 5;
      const confB = b.dayConfidence ?? 5;
      if (confA !== confB) return confA - confB;
      return a.question.number - b.question.number;
    })
    .slice(0, count);
}
