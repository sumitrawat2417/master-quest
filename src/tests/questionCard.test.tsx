import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { QuestionCard } from '../components/lesson/QuestionCard';
import { getDayByNumber } from '../data';
import { useQuestStore } from '../store/useQuestStore';

describe('QuestionCard 4-state Self-Check Machine', () => {
  beforeEach(() => {
    localStorage.clear();
    useQuestStore.getState().resetProgress();
  });

  it('transitions from UNSOLVED through HINT_VIEWED to SOLUTION_REVEALED and switches Python/C tabs', () => {
    const q1 = getDayByNumber(1)!.questions[0];
    const onComplete = vi.fn();
    const onToggleBookmark = vi.fn();

    render(
      <QuestionCard
        question={q1}
        isBookmarked={false}
        onComplete={onComplete}
        onToggleBookmark={onToggleBookmark}
      />
    );

    expect(screen.getByText(/Q1: Hello, World!/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Show Hint/i })).toBeInTheDocument();

    // Reveal hint -> transitions to HINT_VIEWED
    fireEvent.click(screen.getByRole('button', { name: /Show Hint/i }));
    expect(screen.getByText(/Use/i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Solved with Hints/i })
    ).toBeInTheDocument();

    // Reveal solution -> transitions to SOLUTION_REVEALED
    fireEvent.click(screen.getByRole('button', { name: /Compare Solution/i }));
    expect(screen.getByText(/Why It Works/i)).toBeInTheDocument();

    // Switch to C Version tab
    fireEvent.click(screen.getByRole('button', { name: /C Version/i }));
    expect(screen.getByText(/C Solution/i)).toBeInTheDocument();

    // Mark understood -> calls onComplete with 'with_help'
    fireEvent.click(
      screen.getByRole('button', { name: /I Understood & Re-typed It/i })
    );
    expect(onComplete).toHaveBeenCalledWith(q1, 'with_help');
  });

  it('nudges user before peeking on UNSOLVED and awards solo completion directly', () => {
    const q1 = getDayByNumber(1)!.questions[0];
    const onComplete = vi.fn();

    render(
      <QuestionCard
        question={q1}
        isBookmarked={false}
        onComplete={onComplete}
        onToggleBookmark={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Compare Solution/i }));
    expect(
      screen.getByText(/Have you tried coding it locally for 15 minutes/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Keep Trying/i }));
    fireEvent.click(screen.getByRole('button', { name: /I Solved It!/i }));
    expect(onComplete).toHaveBeenCalledWith(q1, 'solo');
    expect(screen.getByText(/Python Solution/i)).toBeInTheDocument();
    expect(screen.getByText(/Why It Works/i)).toBeInTheDocument();
  });
});
