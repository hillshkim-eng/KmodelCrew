/**
 * P6-S5-T1: AdminInquiries 계약 테스트
 */
import './setup';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import type { InquiryRow } from '../../../../types/database';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

vi.mock('../../../../lib/supabase/queries/admin', () => ({
  getAdminInquiries: vi.fn(),
  updateInquiryStatus: vi.fn(),
  deleteInquiry: vi.fn(),
}));

import { deleteInquiry, getAdminInquiries } from '../../../../lib/supabase/queries/admin';
import AdminInquiries from '../AdminInquiries';

const now = new Date().toISOString();
const mockInquiries: (InquiryRow & { program_title?: string })[] = [
  {
    id: 'inq-1', name: '홍길동', phone: '010-1234-5678',
    program_id: 'p1', message: '문의합니다', status: 'new',
    privacy_agreed: true, created_at: now, updated_at: now,
    program_title: '입문반',
  },
  {
    id: 'inq-2', name: '김영희', phone: '010-9876-5432',
    program_id: null, message: null, status: 'in_progress',
    privacy_agreed: true, created_at: now, updated_at: now,
  },
];

function renderPage() {
  return render(<MemoryRouter><AdminInquiries /></MemoryRouter>);
}

describe('AdminInquiries page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getAdminInquiries).mockResolvedValue(mockInquiries);
    vi.mocked(deleteInquiry).mockResolvedValue({ ok: true });
    vi.spyOn(window, 'confirm').mockReturnValue(true);
  });

  it('shows LoadingState while fetching', () => {
    vi.mocked(getAdminInquiries).mockReturnValue(new Promise(() => {}));
    renderPage();
    expect(screen.getByTestId('loading-state')).toBeDefined();
  });

  it('renders admin-inquiries-table with data', async () => {
    renderPage();
    expect(await screen.findByTestId('admin-inquiries-table')).toBeDefined();
  });

  it('shows EmptyState when no inquiries', async () => {
    vi.mocked(getAdminInquiries).mockResolvedValue([]);
    renderPage();
    expect(await screen.findByTestId('empty-state')).toBeDefined();
  });

  it('shows ErrorState on fetch failure', async () => {
    vi.mocked(getAdminInquiries).mockRejectedValue(new Error('fail'));
    renderPage();
    expect(await screen.findByTestId('error-state')).toBeDefined();
  });

  it('displays inquiry names', async () => {
    renderPage();
    expect(await screen.findByText('홍길동')).toBeDefined();
    expect(screen.getByText('김영희')).toBeDefined();
  });

  it('displays status badges with correct labels', async () => {
    renderPage();
    await screen.findByTestId('admin-inquiries-table');
    expect(screen.getByText('신규')).toBeDefined();
    expect(screen.getByText('진행중')).toBeDefined();
  });

  it('shows "-" for null message', async () => {
    renderPage();
    await screen.findByTestId('admin-inquiries-table');
    // inq-2 has null message
    const cells = screen.getAllByText('-');
    expect(cells.length).toBeGreaterThanOrEqual(1);
  });

  it('deletes an inquiry from database and removes it from the table', async () => {
    renderPage();
    await screen.findByTestId('admin-inquiries-table');

    fireEvent.click(screen.getByLabelText('홍길동 문의 삭제'));

    await waitFor(() => expect(deleteInquiry).toHaveBeenCalledWith('inq-1'));
    await waitFor(() => expect(screen.queryByText('홍길동')).toBeNull());
    expect(screen.getByText('김영희')).toBeDefined();
  });

  it('does not delete when confirmation is cancelled', async () => {
    vi.mocked(window.confirm).mockReturnValue(false);

    renderPage();
    await screen.findByTestId('admin-inquiries-table');

    fireEvent.click(screen.getByLabelText('홍길동 문의 삭제'));

    expect(deleteInquiry).not.toHaveBeenCalled();
    expect(screen.getByText('홍길동')).toBeDefined();
  });
});
