/**
 * P2-S2-T1: ProgramDetail 화면 계약 테스트
 */
import './setup';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { cleanup } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach } from 'vitest';
import type { Program, Instructor } from '../../../types/database';

afterEach(() => cleanup());

vi.mock('../../../lib/supabase/queries/programs', () => ({
  getProgramByIdWithInstructor: vi.fn(),
}));

import { getProgramByIdWithInstructor } from '../../../lib/supabase/queries/programs';
import ProgramDetail from '../ProgramDetail';

const now = new Date().toISOString();

const mockProgram: Program = {
  id: 'prog-1',
  title: '입문반',
  subtitle: null,
  target_audience: '시니어 입문자',
  duration_weeks: 16,
  capacity: 20,
  price_krw: 300000,
  tuition_label: '30만원',
  thumbnail_url: '/test.png',
  description: '테스트 설명',
  instructor_id: 'inst-1',
  curriculum: [
    { id: 'c3', week: 3, title: '3주차', summary: '세 번째' },
    { id: 'c1', week: 1, title: '1주차', summary: '첫 번째' },
    { id: 'c2', week: 2, title: '2주차', summary: '두 번째' },
  ],
  is_active: true,
  display_order: 1,
  starts_at: null,
  created_at: now,
  updated_at: now,
};

const mockInstructor: Instructor = {
  id: 'inst-1',
  name: 'KANG MINA',
  role: 'Runway Coach',
  bio: '테스트',
  photo_url: 'https://example.com/photo.jpg',
  is_active: true,
  display_order: 1,
  created_at: now,
  updated_at: now,
};

function renderProgramDetail(id = 'prog-1') {
  return render(
    <MemoryRouter initialEntries={[`/programs/${id}`]}>
      <Routes>
        <Route path="/programs/:id" element={<ProgramDetail />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('ProgramDetail page', () => {
  beforeEach(() => {
    vi.mocked(getProgramByIdWithInstructor).mockResolvedValue({
      program: mockProgram,
      instructor: mockInstructor,
    });
  });

  // ── Loading state ──
  it('shows LoadingState while fetching', () => {
    vi.mocked(getProgramByIdWithInstructor).mockReturnValue(new Promise(() => {}));
    renderProgramDetail();
    expect(screen.getByRole('status')).toBeDefined();
  });

  // ── data-testid: program-detail ──
  it('renders program-detail container', async () => {
    renderProgramDetail();
    expect(await screen.findByTestId('program-detail')).toBeDefined();
  });

  // ── data-testid: curriculum-list ──
  it('renders curriculum-list with sorted items', async () => {
    renderProgramDetail();
    const list = await screen.findByTestId('curriculum-list');
    expect(list).toBeDefined();
    // Curriculum should be sorted by week number
    const weekLabels = screen.getAllByTestId('curriculum-week');
    const weeks = weekLabels.map((el) => el.textContent);
    expect(weeks).toEqual(['Week 1', 'Week 2', 'Week 3']);
  });

  // ── data-testid: instructor-info ──
  it('renders instructor-info with name', async () => {
    renderProgramDetail();
    const info = await screen.findByTestId('instructor-info');
    expect(info.textContent).toContain('KANG MINA');
  });

  // ── Instructor fallback when null ──
  it('shows fallback when instructor is null', async () => {
    vi.mocked(getProgramByIdWithInstructor).mockResolvedValue({
      program: mockProgram,
      instructor: null,
    });
    renderProgramDetail();
    const info = await screen.findByTestId('instructor-info');
    expect(info.textContent).toContain('TBD');
  });

  // ── Nullable price_krw / tuition_label ──
  it('displays tuition_label when set', async () => {
    renderProgramDetail();
    expect(await screen.findByText(/30만원/)).toBeDefined();
  });

  it('displays formatted price when tuition_label is null', async () => {
    vi.mocked(getProgramByIdWithInstructor).mockResolvedValue({
      program: { ...mockProgram, tuition_label: null },
      instructor: mockInstructor,
    });
    renderProgramDetail();
    expect(await screen.findByText(/300,000원/)).toBeDefined();
  });

  it('displays "상담 문의" when both tuition_label and price_krw are null', async () => {
    vi.mocked(getProgramByIdWithInstructor).mockResolvedValue({
      program: { ...mockProgram, tuition_label: null, price_krw: null },
      instructor: mockInstructor,
    });
    renderProgramDetail();
    expect(await screen.findByText(/상담 문의/)).toBeDefined();
  });

  // ── Nullable capacity ──
  it('shows capacity when set', async () => {
    renderProgramDetail();
    expect(await screen.findByText(/20/)).toBeDefined();
  });

  it('shows "제한 없음" when capacity is null', async () => {
    vi.mocked(getProgramByIdWithInstructor).mockResolvedValue({
      program: { ...mockProgram, capacity: null },
      instructor: mockInstructor,
    });
    renderProgramDetail();
    expect(await screen.findByText(/제한 없음/)).toBeDefined();
  });

  // ── Error state ──
  it('shows ErrorState on fetch failure', async () => {
    vi.mocked(getProgramByIdWithInstructor).mockRejectedValue(new Error('fail'));
    renderProgramDetail();
    expect(await screen.findByText(/문제가 발생했습니다/)).toBeDefined();
  });

  // ── Not found ──
  it('shows EmptyState when program is null', async () => {
    vi.mocked(getProgramByIdWithInstructor).mockResolvedValue({
      program: null,
      instructor: null,
    });
    renderProgramDetail();
    expect(await screen.findByText(/프로그램을 찾을 수 없습니다/)).toBeDefined();
  });
});
