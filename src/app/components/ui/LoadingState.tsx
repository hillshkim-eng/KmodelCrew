interface LoadingStateProps {
  message?: string;
  fullScreen?: boolean;
}

export function LoadingState({ message = '로딩 중...', fullScreen = false }: LoadingStateProps) {
  return (
    <div
      data-testid="loading-state"
      data-fullscreen={fullScreen || undefined}
      className={`flex flex-col items-center justify-center gap-3 text-[var(--color-deep-forest)] ${fullScreen ? 'fixed inset-0 z-50 bg-background/80' : 'py-12'}`}
    >
      <div role="status" className="h-8 w-8 animate-spin rounded-full border-4 border-[rgba(0,82,45,0.18)] border-t-[var(--color-foudre-pink)]">
        <span className="sr-only">로딩</span>
      </div>
      <p className="text-sm text-[rgba(0,82,45,0.72)]">{message}</p>
    </div>
  );
}
