/**
 * P4-S1-T1: Contact 화면 계약 테스트
 */
import './setup';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import type { Program } from '../../../types/database';

afterEach(() => cleanup());

vi.mock('../../../lib/supabase/queries/inquiries', () => ({
  createInquiry: vi.fn(),
}));
vi.mock('../../../lib/supabase/queries/programs', () => ({
  getPrograms: vi.fn(),
}));
vi.mock('../../../lib/supabase/queries/siteContent', () => ({
  getContactInfo: vi.fn(),
}));

import { createInquiry } from '../../../lib/supabase/queries/inquiries';
import { getPrograms } from '../../../lib/supabase/queries/programs';
import { getContactInfo } from '../../../lib/supabase/queries/siteContent';
import Contact from '../Contact';

const now = new Date().toISOString();
const mockPrograms: Program[] = [
  {
    id: 'prog-1', title: '입문반', subtitle: null, target_audience: '시니어',
    duration_weeks: 16, capacity: 20, price_krw: null, tuition_label: null,
    thumbnail_url: null, description: '설명', instructor_id: null,
    curriculum: [], is_active: true, display_order: 1, starts_at: null,
    created_at: now, updated_at: now,
  },
];

const mockContactInfo = {
  phone: '02-6369-2580',
  email: 'hillshkim@gmail.com',
  addressLines: ['Seoul, Korea'],
};

function renderContact() {
  return render(<MemoryRouter><Contact /></MemoryRouter>);
}

describe('Contact page', () => {
  beforeEach(() => {
    vi.mocked(getPrograms).mockResolvedValue(mockPrograms);
    vi.mocked(getContactInfo).mockResolvedValue(mockContactInfo);
    vi.mocked(createInquiry).mockResolvedValue({ ok: true });
  });

  // ── data-testid: contact-form ──
  it('renders contact-form', async () => {
    renderContact();
    expect(await screen.findByTestId('contact-form')).toBeDefined();
  });

  // ── Phone format validation ──
  it('formats phone input as 010-1234-5678', async () => {
    renderContact();
    const phoneInput = await screen.findByTestId('phone-input') as HTMLInputElement;
    fireEvent.change(phoneInput, { target: { value: '01012345678' } });
    expect(phoneInput.value).toBe('010-1234-5678');
  });

  it('limits phone to 11 digits', async () => {
    renderContact();
    const phoneInput = await screen.findByTestId('phone-input') as HTMLInputElement;
    fireEvent.change(phoneInput, { target: { value: '010123456789999' } });
    expect(phoneInput.value).toBe('010-1234-5678');
  });

  // ── Consent gate ──
  it('disables submit when consent is not checked', async () => {
    renderContact();
    const submit = await screen.findByTestId('submit-btn') as HTMLButtonElement;
    expect(submit.disabled).toBe(true);
  });

  it('enables submit when consent is checked and required fields filled', async () => {
    renderContact();
    await screen.findByTestId('contact-form');

    fireEvent.change(screen.getByTestId('name-input'), { target: { value: '홍길동' } });
    fireEvent.change(screen.getByTestId('phone-input'), { target: { value: '01012345678' } });
    fireEvent.change(screen.getByTestId('message-input'), { target: { value: '문의합니다' } });
    fireEvent.click(screen.getByTestId('consent-checkbox'));

    const submit = screen.getByTestId('submit-btn') as HTMLButtonElement;
    expect(submit.disabled).toBe(false);
  });

  // ── Submit state transition ──
  it('shows submitting state during form submission', async () => {
    vi.mocked(createInquiry).mockReturnValue(new Promise(() => {})); // never resolves
    renderContact();
    await screen.findByTestId('contact-form');

    fireEvent.change(screen.getByTestId('name-input'), { target: { value: '홍길동' } });
    fireEvent.change(screen.getByTestId('phone-input'), { target: { value: '01012345678' } });
    fireEvent.change(screen.getByTestId('message-input'), { target: { value: '문의합니다' } });
    fireEvent.click(screen.getByTestId('consent-checkbox'));
    fireEvent.submit(screen.getByTestId('contact-form'));

    await waitFor(() => {
      const btn = screen.getByTestId('submit-btn') as HTMLButtonElement;
      expect(btn.disabled).toBe(true);
      expect(btn.textContent).toContain('Sending');
    });
  });

  it('shows success notice after submission', async () => {
    renderContact();
    await screen.findByTestId('contact-form');

    fireEvent.change(screen.getByTestId('name-input'), { target: { value: '홍길동' } });
    fireEvent.change(screen.getByTestId('phone-input'), { target: { value: '01012345678' } });
    fireEvent.change(screen.getByTestId('program-select'), { target: { value: 'prog-1' } });
    fireEvent.change(screen.getByTestId('message-input'), { target: { value: '문의합니다' } });
    fireEvent.click(screen.getByTestId('consent-checkbox'));
    fireEvent.submit(screen.getByTestId('contact-form'));

    expect(await screen.findByTestId('form-notice')).toBeDefined();
    expect(screen.getByTestId('form-notice').textContent).toContain('정상적으로 접수');
    expect(createInquiry).toHaveBeenCalledWith({
      name: '홍길동',
      phone: '010-1234-5678',
      programId: 'prog-1',
      programTitle: '입문반',
      message: '문의합니다',
      privacyAgreed: true,
    });
  });

  it('shows error notice on submission failure', async () => {
    vi.mocked(createInquiry).mockResolvedValue({ ok: false, message: '저장 실패' });
    renderContact();
    await screen.findByTestId('contact-form');

    fireEvent.change(screen.getByTestId('name-input'), { target: { value: '홍길동' } });
    fireEvent.change(screen.getByTestId('phone-input'), { target: { value: '01012345678' } });
    fireEvent.change(screen.getByTestId('message-input'), { target: { value: '문의합니다' } });
    fireEvent.click(screen.getByTestId('consent-checkbox'));
    fireEvent.submit(screen.getByTestId('contact-form'));

    expect(await screen.findByTestId('form-notice')).toBeDefined();
    expect(screen.getByTestId('form-notice').textContent).toContain('저장 실패');
  });

  // ── Loading state for initial data ──
  it('shows LoadingState while loading programs', () => {
    vi.mocked(getPrograms).mockReturnValue(new Promise(() => {}));
    vi.mocked(getContactInfo).mockReturnValue(new Promise(() => {}));
    renderContact();
    expect(screen.getByTestId('loading-state')).toBeDefined();
  });

  // ── Error state ──
  it('shows ErrorState on data fetch failure', async () => {
    vi.mocked(getPrograms).mockRejectedValue(new Error('fail'));
    renderContact();
    expect(await screen.findByTestId('error-state')).toBeDefined();
  });

  // ── Program selector ──
  it('renders program options in select', async () => {
    renderContact();
    const select = await screen.findByTestId('program-select') as HTMLSelectElement;
    expect(select.options.length).toBe(2); // General + 1 program
  });
});
