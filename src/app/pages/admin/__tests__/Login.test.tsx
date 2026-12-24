/**
 * P6-S1-T1: Login 인증 플로우 테스트
 */
import './setup';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';

afterEach(() => cleanup());

const mockNavigate = vi.fn();
vi.mock('react-router', async () => {
  const actual = await vi.importActual('react-router');
  return { ...actual, useNavigate: () => mockNavigate };
});

vi.mock('../../../../lib/supabase/auth', () => ({
  signIn: vi.fn(),
  getSession: vi.fn(),
}));

import { signIn, getSession } from '../../../../lib/supabase/auth';
import Login from '../Login';

function renderLogin() {
  return render(<MemoryRouter><Login /></MemoryRouter>);
}

describe('Login page', () => {
  beforeEach(() => {
    vi.mocked(getSession).mockResolvedValue(null);
    vi.mocked(signIn).mockResolvedValue({ user: null, error: null });
    mockNavigate.mockClear();
  });

  it('renders login-form with data-testid', async () => {
    renderLogin();
    expect(await screen.findByTestId('login-form')).toBeDefined();
  });

  it('renders email and password inputs', async () => {
    renderLogin();
    expect(await screen.findByTestId('email-input')).toBeDefined();
    expect(screen.getByTestId('password-input')).toBeDefined();
  });

  it('disables submit button while loading', async () => {
    vi.mocked(signIn).mockReturnValue(new Promise(() => {}));
    renderLogin();
    await screen.findByTestId('login-form');

    fireEvent.change(screen.getByTestId('email-input'), { target: { value: 'a@b.com' } });
    fireEvent.change(screen.getByTestId('password-input'), { target: { value: '1234' } });
    fireEvent.submit(screen.getByTestId('login-form'));

    await waitFor(() => {
      const btn = screen.getByTestId('login-submit') as HTMLButtonElement;
      expect(btn.disabled).toBe(true);
    });
  });

  it('shows error message on auth failure', async () => {
    vi.mocked(signIn).mockResolvedValue({ user: null, error: '잘못된 이메일 또는 비밀번호' });
    renderLogin();
    await screen.findByTestId('login-form');

    fireEvent.change(screen.getByTestId('email-input'), { target: { value: 'a@b.com' } });
    fireEvent.change(screen.getByTestId('password-input'), { target: { value: 'wrong' } });
    fireEvent.submit(screen.getByTestId('login-form'));

    expect(await screen.findByTestId('login-error')).toBeDefined();
  });

  it('navigates on successful login', async () => {
    vi.mocked(signIn).mockResolvedValue({ user: {} as any, error: null });
    renderLogin();
    await screen.findByTestId('login-form');

    fireEvent.change(screen.getByTestId('email-input'), { target: { value: 'a@b.com' } });
    fireEvent.change(screen.getByTestId('password-input'), { target: { value: 'pass' } });
    fireEvent.submit(screen.getByTestId('login-form'));

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/admin/programs', { replace: true });
    });
  });

  it('redirects if session already exists', async () => {
    vi.mocked(getSession).mockResolvedValue({} as any);
    renderLogin();
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/admin/programs', { replace: true });
    });
  });
});
