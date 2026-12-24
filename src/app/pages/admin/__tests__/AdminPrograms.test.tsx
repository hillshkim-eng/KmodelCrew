/**
 * P6-S2-T1: AdminPrograms 계약 테스트
 */
import './setup';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import type { LegacyProgramRow } from '../../../../types/database';

afterEach(() => cleanup());

vi.mock('../../../../lib/supabase/queries/admin', () => ({
  getAdminPrograms: vi.fn(),
  createProgram: vi.fn(),
  updateProgram: vi.fn(),
  deleteProgram: vi.fn(),
}));

import { getAdminPrograms } from '../../../../lib/supabase/queries/admin';
import AdminPrograms from '../AdminPrograms';

const now = new Date().toISOString();
const mockPrograms: LegacyProgramRow[] = [
  {
    id: 'p1', title: '입문반', subtitle: null, target_audience: '시니어',
    duration_weeks: 16, capacity: 20, price_krw: null, tuition_label: null,
    thumbnail_url: null, description: '설명', instructor_id: null,
    is_active: true, display_order: 1, starts_at: null,
    created_at: now, updated_at: now,
  },
];

function renderPage() {
  return render(<MemoryRouter><AdminPrograms /></MemoryRouter>);
}

describe('AdminPrograms page', () => {
  beforeEach(() => {
    vi.mocked(getAdminPrograms).mockResolvedValue(mockPrograms);
  });

  it('shows LoadingState while fetching', () => {
    vi.mocked(getAdminPrograms).mockReturnValue(new Promise(() => {}));
    renderPage();
    expect(screen.getByTestId('loading-state')).toBeDefined();
  });

  it('renders admin-programs-table with data', async () => {
    renderPage();
    expect(await screen.findByTestId('admin-programs-table')).toBeDefined();
  });

  it('shows EmptyState when no programs', async () => {
    vi.mocked(getAdminPrograms).mockResolvedValue([]);
    renderPage();
    expect(await screen.findByTestId('empty-state')).toBeDefined();
  });

  it('shows ErrorState on fetch failure', async () => {
    vi.mocked(getAdminPrograms).mockRejectedValue(new Error('fail'));
    renderPage();
    expect(await screen.findByTestId('error-state')).toBeDefined();
  });

  it('displays program title in table', async () => {
    renderPage();
    expect(await screen.findByText('입문반')).toBeDefined();
  });
});
