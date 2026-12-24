interface EmptyStateProps {
  title?: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  title,
  message = '데이터가 없습니다',
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div data-testid="empty-state" className="flex flex-col items-center justify-center gap-4 py-12 text-center text-[var(--color-deep-forest)]">
      <div className="rounded-full border border-[rgba(0,82,45,0.18)] bg-[var(--color-ash-whisper)] p-3">
        <svg className="h-6 w-6 text-[var(--color-foudre-pink)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
        </svg>
      </div>
      <div>
        {title && <h3 className="text-lg font-bold">{title}</h3>}
        <p className="mt-1 text-sm text-[rgba(0,82,45,0.72)]">{message}</p>
      </div>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="foudre-button text-sm"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
