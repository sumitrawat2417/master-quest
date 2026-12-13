import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { CertificateCard } from '../components/trophy/CertificateCard';
import { getDayByNumber } from '../data';
import { ArmoryPage } from '../pages/ArmoryPage';
import { ReviewPage } from '../pages/ReviewPage';
import {
  WEEKEND_REVIEW_BONUS_XP,
  useQuestStore,
} from '../store/useQuestStore';

describe('ArmoryPage, ReviewPage & Certificate', () => {
  beforeEach(() => {
    localStorage.clear();
    useQuestStore.getState().resetProgress();
  });

  it('filters Armory guides by search keyword', () => {
    render(
      <MemoryRouter>
        <ArmoryPage />
      </MemoryRouter>
    );

    const searchInput = screen.getByRole('searchbox', {
      name: /Search Knowledge Armory/i,
    });
    fireEvent.change(searchInput, { target: { value: 'RecursionError' } });

    expect(
      screen.getByRole('heading', { name: /Debugging Error Decoder/i })
    ).toBeInTheDocument();
  });

  it('allows clearing a flagged question in ReviewPage and claiming +25 XP bonus', () => {
    const q1 = getDayByNumber(1)!.questions[0];
    useQuestStore.getState().completeQuestion(q1, 'with_help', '2026-12-13');

    render(
      <MemoryRouter>
        <ReviewPage />
      </MemoryRouter>
    );

    expect(screen.getByText(/Q1: Hello, World!/i)).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: /Re-Solved From Memory/i })
    );
    expect(useQuestStore.getState().completedQuestions[q1.id].needsReview).toBe(
      false
    );

    fireEvent.click(
      screen.getByRole('button', { name: /Claim \+25 XP Bonus/i })
    );
    expect(useQuestStore.getState().totalXp).toBe(
      q1.xp + WEEKEND_REVIEW_BONUS_XP
    );
  });

  it('locks Certificate below 9,200 XP and unlocks PNG/Print controls at 9,200+ XP', () => {
    const { rerender } = render(
      <CertificateCard
        userName="Sumit"
        totalXp={1200}
        solvedCount={40}
        builtProjectsCount={3}
      />
    );
    expect(screen.getByText(/8,000 more XP/i)).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Download PNG/i })
    ).not.toBeInTheDocument();

    rerender(
      <CertificateCard
        userName="Sumit"
        totalXp={9200}
        solvedCount={195}
        builtProjectsCount={15}
      />
    );
    expect(
      screen.getByRole('button', { name: /Download PNG/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Print \/ PDF/i })
    ).toBeInTheDocument();
  });
});
