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
      <p className="muted-copy text-[0.65rem] font-semibold uppercase tracking-[0.28em]">Weekly horizon</p>

      <div className="mt-3 flex items-center justify-between gap-3">
        <button
          className="ghost-button rounded-full px-4 py-2 text-sm font-semibold text-slate-800 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isPending}
          onClick={onPrevious}
          type="button"
        >
          Previous
        </button>

        <button
          className="ghost-button rounded-full px-4 py-2 text-sm font-semibold text-slate-800 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isPending}
          onClick={onNext}
          type="button"
        >
          Next
        </button>
      </div>

      <div className="mt-5 flex items-end justify-between gap-4">
        <div>
          <h2 className="display-title text-2xl">{rangeLabel}</h2>
          <p className="muted-copy mt-1 text-sm">
            {isPending ? "Loading seed planner..." : isCurrentWeek ? "Current week" : "Preview week"}
          </p>
        </div>

        {!isCurrentWeek ? (
          <button
            className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isPending}
            onClick={onCurrent}
            type="button"
          >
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
