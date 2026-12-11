export const Spinner = ({ className = 'h-5 w-5' }: { className?: string }) => (
  <span
    className={`inline-block animate-spin rounded-full border-2 border-current border-t-transparent ${className}`}
    role="status"
    aria-label="Loading"
  />
);

export const PageLoader = () => (
  <div className="flex min-h-[45vh] flex-col items-center justify-center gap-4 text-ink-muted">
    <Spinner className="h-9 w-9 text-brand" />
    <p className="text-sm font-semibold">Loading events…</p>
  </div>
);
