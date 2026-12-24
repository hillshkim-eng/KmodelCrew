/**
 * P6-S3-T1: AdminInstructors 계약 테스트
 */
import './setup';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import type { Instructor } from '../../../../types/database';

afterEach(() => cleanup());

vi.mock('../../../../lib/supabase/queries/admin', () => ({
  getAdminInstructors: vi.fn(),
  createInstructor: vi.fn(),
  updateInstructor: vi.fn(),
  deleteInstructor: vi.fn(),
  uploadImage: vi.fn(),
}));

import { getAdminInstructors } from '../../../../lib/supabase/queries/admin';
import AdminInstructors from '../AdminInstructors';

const now = new Date().toISOString();
const mockInstructors: Instructor[] = [
  {
    id: 'i1', name: 'KANG MINA', role: 'Runway Coach', bio: null,
    photo_url: null, is_active: true, display_order: 1,
    created_at: now, updated_at: now,
  },
];

function renderPage() {
  return render(<MemoryRouter><AdminInstructors /></MemoryRouter>);
}

describe('AdminInstructors page', () => {
  beforeEach(() => {
    vi.mocked(getAdminInstructors).mockResolvedValue(mockInstructors);
  });

  it('shows LoadingState while fetching', () => {
    vi.mocked(getAdminInstructors).mockReturnValue(new Promise(() => {}));
    renderPage();
    expect(screen.getByTestId('loading-state')).toBeDefined();
  });

  it('renders admin-instructors-table with data', async () => {
    renderPage();
    expect(await screen.findByTestId('admin-instructors-table')).toBeDefined();
  });

  it('shows EmptyState when no instructors', async () => {
    vi.mocked(getAdminInstructors).mockResolvedValue([]);
    renderPage();
    expect(await screen.findByTestId('empty-state')).toBeDefined();
  });

  it('shows ErrorState on fetch failure', async () => {
    vi.mocked(getAdminInstructors).mockRejectedValue(new Error('fail'));
    renderPage();
    expect(await screen.findByTestId('error-state')).toBeDefined();
  });

  it('displays instructor name in table', async () => {
    renderPage();
    expect(await screen.findByText('KANG MINA')).toBeDefined();
  });
});
