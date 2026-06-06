import { useEffect, useState, useTransition } from "react";

import { AppShell } from "./components/AppShell";
import { SidebarPanel } from "./components/SidebarPanel";
import { WeekNavigator } from "./components/WeekNavigator";
import { WeeklyCalendar } from "./components/WeeklyCalendar";
import { addWeeks, formatWeekRange, getStartOfWeek, isSameCalendarDay } from "./lib/date";
import { plannerStorage } from "./lib/plannerStorage";
import type { PlannerSnapshot } from "./types/planner";

const todayWeekStart = getStartOfWeek(new Date());

function getOverviewChips(snapshot: PlannerSnapshot) {
  return [
    `${snapshot.projects.length} projects`,
    `${snapshot.tasks.length} tasks`,
    `${snapshot.timeBlocks.length} scheduled blocks`,
    "Storage adapter ready for local or Supabase later"
  ];
}

export default function App() {
  const [weekStart, setWeekStart] = useState(todayWeekStart);
  const [snapshot, setSnapshot] = useState(() => plannerStorage.loadWeek(todayWeekStart));
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setSnapshot(plannerStorage.loadWeek(weekStart));
  }, [weekStart]);

  const isCurrentWeek = isSameCalendarDay(weekStart, todayWeekStart);
  const weekLabel = formatWeekRange(weekStart);
  const overviewChips = getOverviewChips(snapshot);

  function moveWeek(direction: -1 | 1) {
    startTransition(() => {
      setWeekStart((currentWeek) => addWeeks(currentWeek, direction));
    });
  }

  function jumpToCurrentWeek() {
    startTransition(() => {
      setWeekStart(todayWeekStart);
    });
  }

  return (
    <AppShell
      header={
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl">
            <span className="eyebrow-chip inline-flex rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em]">
              Planner foundation
            </span>
            <h1 className="display-title mt-4 text-4xl leading-tight sm:text-5xl">
              One calm place for projects, habits, commitments, and the week they need to fit inside.
            </h1>
            <p className="muted-copy mt-4 max-w-2xl text-sm leading-6 sm:text-base">
              This first build stays intentionally small: a polished read-only planner shell with a weekly
              calendar, typed planning entities, seeded product data, and a storage seam we can evolve later.
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              {overviewChips.map((chip) => (
                <span
                  key={chip}
                  className="rounded-full bg-white/75 px-3 py-1.5 text-xs font-semibold tracking-[0.08em] text-slate-700"
                >
                  {chip}
                </span>
              ))}
            </div>
          </div>

          <WeekNavigator
            isCurrentWeek={isCurrentWeek}
            isPending={isPending}
            rangeLabel={weekLabel}
            onCurrent={jumpToCurrentWeek}
            onNext={() => moveWeek(1)}
            onPrevious={() => moveWeek(-1)}
          />
        </div>
      }
      sidebar={<SidebarPanel snapshot={snapshot} />}
    >
      <WeeklyCalendar projects={snapshot.projects} timeBlocks={snapshot.timeBlocks} weekStart={weekStart} />
    </AppShell>
  );
}
