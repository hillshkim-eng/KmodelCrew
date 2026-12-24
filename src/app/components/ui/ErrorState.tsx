interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorState({ title = '문제가 발생했습니다', message, onRetry }: ErrorStateProps) {
  return (
    <div data-testid="error-state" className="flex flex-col items-center justify-center gap-4 py-12 text-center text-[var(--color-deep-forest)]">
      <div className="rounded-full border border-destructive/40 bg-destructive/10 p-3">
        <svg className="h-6 w-6 text-destructive" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
        </svg>
      </div>
      <div>
        <h3 className="text-lg font-bold">{title}</h3>
        <p className="mt-1 text-sm text-[rgba(0,82,45,0.72)]">{message}</p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="foudre-button text-sm"
        >
          다시 시도
        </button>
      )}
    </div>
  );
}
