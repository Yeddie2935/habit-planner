interface WeekNavigatorProps {
  rangeLabel: string;
  isCurrentWeek: boolean;
  isPending: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onCurrent: () => void;
}

export function WeekNavigator({
  rangeLabel,
  isCurrentWeek,
  isPending,
  onPrevious,
  onNext,
  onCurrent
}: WeekNavigatorProps) {
  return (
    <section className="section-card w-full max-w-md rounded-2xl p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="muted-copy text-[0.66rem] font-semibold uppercase tracking-[0.14em]">Weekly horizon</p>

        <div className="flex items-center gap-1.5">
          <button
            aria-label="Previous week"
            className="btn btn-ghost btn-sm h-8 w-8 !p-0 text-base"
            disabled={isPending}
            onClick={onPrevious}
            type="button"
          >
            ‹
          </button>
          <button
            aria-label="Next week"
            className="btn btn-ghost btn-sm h-8 w-8 !p-0 text-base"
            disabled={isPending}
            onClick={onNext}
            type="button"
          >
            ›
          </button>
        </div>
      </div>

      <div className="mt-3 flex items-end justify-between gap-4">
        <div>
          <h2 className="display-title text-xl">{rangeLabel}</h2>
          <p className="muted-copy mt-1 text-sm">
            {isPending ? "Loading planner…" : isCurrentWeek ? "Current week" : "Preview week"}
          </p>
        </div>

        {!isCurrentWeek ? (
          <button className="btn btn-primary" disabled={isPending} onClick={onCurrent} type="button">
            This week
          </button>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-md border border-[color:var(--line)] bg-[color:var(--surface-muted)] px-2.5 py-1 text-xs font-medium text-[color:var(--ink-soft)]">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            On track
          </span>
        )}
      </div>
    </section>
  );
}
