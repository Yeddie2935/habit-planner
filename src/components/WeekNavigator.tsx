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
    <section className="section-card w-full max-w-md rounded-[28px] p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="muted-copy text-[0.65rem] font-semibold uppercase tracking-[0.28em]">Weekly horizon</p>

        <div className="flex items-center gap-2">
          <button
            aria-label="Previous week"
            className="btn btn-ghost btn-sm h-8 w-8 !p-0"
            disabled={isPending}
            onClick={onPrevious}
            type="button"
          >
            ‹
          </button>
          <button
            aria-label="Next week"
            className="btn btn-ghost btn-sm h-8 w-8 !p-0"
            disabled={isPending}
            onClick={onNext}
            type="button"
          >
            ›
          </button>
        </div>
      </div>

      <div className="mt-4 flex items-end justify-between gap-4">
        <div>
          <h2 className="display-title text-2xl">{rangeLabel}</h2>
          <p className="muted-copy mt-1 text-sm">
            {isPending ? "Loading planner…" : isCurrentWeek ? "Current week" : "Preview week"}
          </p>
        </div>

        {!isCurrentWeek ? (
          <button className="btn btn-primary" disabled={isPending} onClick={onCurrent} type="button">
            This week
          </button>
        ) : (
          <span className="eyebrow-chip rounded-full px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.18em]">
            On track
          </span>
        )}
      </div>
    </section>
  );
}
