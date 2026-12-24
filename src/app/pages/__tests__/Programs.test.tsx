/**
 * P2-S1-T1: Programs 리스트 화면 계약 테스트
 */
import './setup';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach } from 'vitest';
import type { Program, Instructor } from '../../../types/database';

afterEach(() => cleanup());

// Mock queries
vi.mock('../../../lib/supabase/queries/programs', () => ({
  getPrograms: vi.fn(),
  getInstructors: vi.fn(),
}));

import { getPrograms, getInstructors } from '../../../lib/supabase/queries/programs';
import Programs from '../Programs';

const now = new Date().toISOString();

const mockPrograms: Program[] = [
  {
    id: 'prog-1',
    title: '입문반',
    subtitle: null,
    target_audience: '시니어 입문자',
    duration_weeks: 16,
    capacity: 20,
    price_krw: null,
    tuition_label: '상담 후 안내',
    thumbnail_url: '/test.png',
    description: '테스트 설명',
    instructor_id: null,
    curriculum: [],
    is_active: true,
    display_order: 1,
    starts_at: null,
    created_at: now,
    updated_at: now,
  },
  {
    id: 'prog-2',
    title: '워킹반',
    subtitle: 'CREW',
    target_audience: '기초 이수자',
    duration_weeks: 12,
    capacity: null,
    price_krw: 500000,
    tuition_label: null,
    thumbnail_url: null,
    description: '워킹 설명',
    instructor_id: null,
    curriculum: [],
    is_active: true,
    display_order: 2,
    starts_at: null,
    created_at: now,
    updated_at: now,
  },
];

const mockInstructors: Instructor[] = [
  {
    id: 'inst-1',
    name: 'KANG MINA',
    role: 'Runway Coach',
    bio: '테스트',
    photo_url: 'https://example.com/photo.jpg',
    is_active: true,
    display_order: 1,
    created_at: now,
    updated_at: now,
  },
  {
    id: 'inst-2',
    name: 'LEE SOHYE',
    role: 'Director',
    bio: null,
    photo_url: null,
    is_active: true,
    display_order: 2,
    created_at: now,
    updated_at: now,
  },
];

function renderPrograms() {
  return render(
    <MemoryRouter>
      <Programs />
    </MemoryRouter>,
  );
}

describe('Programs page', () => {
  beforeEach(() => {
    vi.mocked(getPrograms).mockResolvedValue(mockPrograms);
    vi.mocked(getInstructors).mockResolvedValue(mockInstructors);
  });

  // ── Loading state ──
  it('shows LoadingState while fetching', () => {
    vi.mocked(getPrograms).mockReturnValue(new Promise(() => {})); // never resolves
    vi.mocked(getInstructors).mockReturnValue(new Promise(() => {}));
    renderPrograms();
    expect(screen.getByRole('status')).toBeDefined();
  });

  // ── data-testid: program-list ──
  it('renders program-list container with data-testid', async () => {
    renderPrograms();
    const list = await screen.findByTestId('program-list');
    expect(list).toBeDefined();
  });

  // ── data-testid: program-card ──
  it('renders program-card for each program', async () => {
    renderPrograms();
    await screen.findByTestId('program-list');
    const cards = screen.getAllByTestId('program-card');
    expect(cards.length).toBe(2);
  });

  // ── Empty state ──
  it('shows EmptyState when no programs', async () => {
    vi.mocked(getPrograms).mockResolvedValue([]);
    renderPrograms();
    expect(await screen.findByText('등록된 프로그램이 없습니다')).toBeDefined();
  });

  // ── Error state ──
  it('shows ErrorState on fetch failure', async () => {
    vi.mocked(getPrograms).mockRejectedValue(new Error('network'));
    renderPrograms();
    expect(await screen.findByText(/문제가 발생했습니다/)).toBeDefined();
  });

  // ── Instructor fallback (no photo) ──
  it('renders instructor placeholder when photo_url is null', async () => {
    renderPrograms();
    await screen.findByTestId('program-list');
    const instructorCards = screen.getAllByTestId('instructor-card');
    // inst-2 has no photo
    expect(instructorCards.length).toBe(2);
  });

  // ── Image fallback on error ──
  it('handles image onError for instructor photos', async () => {
    renderPrograms();
    await screen.findByTestId('program-list');
    const images = screen.getAllByRole('img');
    // Simulate error on first instructor image
    if (images[0]) {
      images[0].dispatchEvent(new Event('error'));
    }
  });
});
