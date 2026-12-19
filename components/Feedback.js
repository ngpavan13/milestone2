export function Spinner({ label = "Loading" }) {
  return (
    <div role="status" className="flex items-center gap-3 py-8 text-ink-soft">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-line border-t-ink" />
      <span className="text-sm">{label}</span>
    </div>
  );
}

export function ErrorBanner({ message, onRetry }) {
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-stamp/40 bg-white p-4">
      <p className="text-sm text-stamp">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn btn-ghost !py-1.5">
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title, children, action }) {
  return (
    <div className="rounded-md border border-dashed border-line bg-white p-8 text-center">
      <h3 className="text-lg font-semibold">{title}</h3>
      {children && <p className="mx-auto mt-1 max-w-sm text-sm text-ink-soft">{children}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
