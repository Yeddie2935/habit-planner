interface EmptyStateProps {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ message, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-[color:var(--line-strong)] bg-[color:var(--surface-muted)] px-4 py-6 text-center">
      <p className="muted-copy text-sm">{message}</p>
      {actionLabel && onAction ? (
        <button className="btn btn-ghost btn-sm" onClick={onAction} type="button">
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
