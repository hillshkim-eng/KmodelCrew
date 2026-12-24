/**
 * P1-S0-T2: Global loading/error/empty state components
 */
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from './test-utils';
import { LoadingState } from '../LoadingState';
import { ErrorState } from '../ErrorState';
import { EmptyState } from '../EmptyState';

// ── LoadingState ────────────────────────────────────────────────
describe('LoadingState', () => {
  it('renders a spinner with accessible role', () => {
    render(<LoadingState />);
    expect(screen.getByRole('status')).toBeDefined();
  });

  it('renders default loading text', () => {
    render(<LoadingState />);
    expect(screen.getByText('로딩 중...')).toBeDefined();
  });

  it('renders custom message', () => {
    render(<LoadingState message="데이터를 불러오는 중..." />);
    expect(screen.getByText('데이터를 불러오는 중...')).toBeDefined();
  });

  it('renders fullscreen variant', () => {
    const { container } = render(<LoadingState fullScreen />);
    expect(container.querySelector('[data-fullscreen="true"]')).toBeDefined();
  });
});

// ── ErrorState ──────────────────────────────────────────────────
describe('ErrorState', () => {
  it('renders error message', () => {
    render(<ErrorState message="서버 오류가 발생했습니다" />);
    expect(screen.getByText('서버 오류가 발생했습니다')).toBeDefined();
  });

  it('renders default title', () => {
    render(<ErrorState message="에러" />);
    expect(screen.getByText('문제가 발생했습니다')).toBeDefined();
  });

  it('renders custom title', () => {
    render(<ErrorState title="네트워크 오류" message="연결 실패" />);
    expect(screen.getByText('네트워크 오류')).toBeDefined();
  });

  it('renders retry button and fires callback', () => {
    const onRetry = vi.fn();
    render(<ErrorState message="에러" onRetry={onRetry} />);
    const btn = screen.getByRole('button', { name: '다시 시도' });
    fireEvent.click(btn);
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it('hides retry button when no callback', () => {
    render(<ErrorState message="에러" />);
    expect(screen.queryByRole('button', { name: '다시 시도' })).toBeNull();
  });
});

// ── EmptyState ──────────────────────────────────────────────────
describe('EmptyState', () => {
  it('renders default empty message', () => {
    render(<EmptyState />);
    expect(screen.getByText('데이터가 없습니다')).toBeDefined();
  });

  it('renders custom message', () => {
    render(<EmptyState message="등록된 프로그램이 없습니다" />);
    expect(screen.getByText('등록된 프로그램이 없습니다')).toBeDefined();
  });

  it('renders custom title', () => {
    render(<EmptyState title="프로그램" message="없음" />);
    expect(screen.getByText('프로그램')).toBeDefined();
  });

  it('renders action button when provided', () => {
    const onAction = vi.fn();
    render(<EmptyState message="없음" actionLabel="추가하기" onAction={onAction} />);
    const btn = screen.getByRole('button', { name: '추가하기' });
    fireEvent.click(btn);
    expect(onAction).toHaveBeenCalledOnce();
  });
});
