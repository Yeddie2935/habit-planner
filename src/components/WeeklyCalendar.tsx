import {
  differenceInCalendarDays,
  formatHourLabel,
  formatTimeRange,
  getDaysOfWeek,
  isSameCalendarDay,
  WEEKDAY_SHORT_NAMES
} from "../lib/date";
import type { PlannerColor, Project, TimeBlock } from "../types/planner";

const GRID_START_HOUR = 6;
const GRID_END_HOUR = 22;
const HOUR_HEIGHT = 64;
const DAY_COLUMN_HEIGHT = (GRID_END_HOUR - GRID_START_HOUR) * HOUR_HEIGHT;
const gridLines = Array.from({ length: GRID_END_HOUR - GRID_START_HOUR + 1 }, (_, index) => GRID_START_HOUR + index);

const paletteByColor: Record<PlannerColor, string> = {
  sky: "border-sky-200 bg-sky-50 text-sky-800",
  amber: "border-amber-200 bg-amber-50 text-amber-800",
  emerald: "border-emerald-200 bg-emerald-50 text-emerald-800",
  rose: "border-rose-200 bg-rose-50 text-rose-800",
  slate: "border-slate-200 bg-slate-50 text-slate-700"
};

const defaultKindColor: Record<TimeBlock["kind"], PlannerColor> = {
  task: "sky",
  habit: "emerald",
  commitment: "rose",
  focus: "slate",
  break: "amber",
  custom: "slate"
};

const kindStripeClass: Record<TimeBlock["kind"], string> = {
  task: "bg-sky-500",
  habit: "bg-emerald-500",
  commitment: "bg-rose-500",
  focus: "bg-indigo-500",
  break: "bg-amber-500",
  custom: "bg-slate-400"
};

const blockLabelByKind: Record<TimeBlock["kind"], string> = {
  task: "Task",
  habit: "Habit",
  commitment: "Commitment",
  focus: "Focus",
  break: "Break",
  custom: "Custom"
};

interface WeeklyCalendarProps {
  weekStart: Date;
  projects: Project[];
  timeBlocks: TimeBlock[];
  onAddTimeBlock: () => void;
  onEditTimeBlock: (timeBlock: TimeBlock) => void;
}

function getDurationMinutes(timeBlock: TimeBlock) {
  return (new Date(timeBlock.endAt).getTime() - new Date(timeBlock.startAt).getTime()) / 60000;
}

function getBlockColor(timeBlock: TimeBlock, projectsById: Map<string, Project>) {
  if (timeBlock.color) {
    return timeBlock.color;
  }

  if (timeBlock.projectId) {
    return projectsById.get(timeBlock.projectId)?.color ?? defaultKindColor[timeBlock.kind];
  }

  return defaultKindColor[timeBlock.kind];
}

function getBlockTop(timeBlock: TimeBlock) {
  const start = new Date(timeBlock.startAt);
  const minutesFromGridStart = (start.getHours() - GRID_START_HOUR) * 60 + start.getMinutes();
  return (minutesFromGridStart / 60) * HOUR_HEIGHT;
}

function getCurrentTimeOffset(now: Date) {
  const minutesFromGridStart = (now.getHours() - GRID_START_HOUR) * 60 + now.getMinutes();
  const maxMinutes = (GRID_END_HOUR - GRID_START_HOUR) * 60;

  if (minutesFromGridStart < 0 || minutesFromGridStart > maxMinutes) {
    return null;
  }

  return (minutesFromGridStart / 60) * HOUR_HEIGHT;
}

function formatPlannedHours(timeBlocks: TimeBlock[]) {
  const totalMinutes = timeBlocks.reduce((minutes, block) => minutes + getDurationMinutes(block), 0);
  const roundedHours = Math.round((totalMinutes / 60) * 10) / 10;
  return `${roundedHours} planned hours`;
}

export function WeeklyCalendar({
  weekStart,
  projects,
  timeBlocks,
  onAddTimeBlock,
  onEditTimeBlock
}: WeeklyCalendarProps) {
  const projectsById = new Map(projects.map((project) => [project.id, project]));
  const days = getDaysOfWeek(weekStart);
  const today = new Date();
  const nowOffset = getCurrentTimeOffset(today);

  return (
    <section className="section-card overflow-hidden rounded-2xl">
      <div className="flex flex-col gap-4 border-b border-[color:var(--line)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="muted-copy text-[0.66rem] font-semibold uppercase tracking-[0.14em]">Week canvas</p>
          <h2 className="display-title mt-1 text-xl">Week at a glance</h2>
          <p className="muted-copy mt-1 text-sm">
            {timeBlocks.length} {timeBlocks.length === 1 ? "block" : "blocks"} · {formatPlannedHours(timeBlocks)}
          </p>
        </div>

        <button className="btn btn-primary self-start sm:self-auto" onClick={onAddTimeBlock} type="button">
          + Add time block
        </button>
      </div>

      <div className="scroll-soft overflow-x-auto">
        <div className="min-w-[1020px]">
          <div className="grid grid-cols-[72px_repeat(7,minmax(150px,1fr))] border-b border-[color:var(--line)]">
            <div className="border-r border-[color:var(--line)] px-3 py-3 text-[0.65rem] font-semibold uppercase tracking-[0.28em] text-slate-500">
              Hours
            </div>

            {days.map((day, dayIndex) => {
              const isToday = isSameCalendarDay(day, today);
              const isWeekend = dayIndex >= 5;

              return (
                <div
                  key={day.toISOString()}
                  className={`border-r border-[color:var(--line)] px-4 py-3 last:border-r-0 ${
                    isToday ? "bg-indigo-50/60" : isWeekend ? "bg-[color:var(--surface-muted)]" : ""
                  }`}
                >
                  <p
                    className={`text-[0.7rem] font-semibold uppercase tracking-[0.12em] ${
                      isToday ? "text-indigo-600" : "muted-copy"
                    }`}
                  >
                    {WEEKDAY_SHORT_NAMES[dayIndex]}
                  </p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <span className={`text-2xl font-semibold tracking-tight ${isToday ? "text-indigo-700" : "text-[color:var(--ink)]"}`}>
                      {day.getDate()}
                    </span>
                    {isToday ? (
                      <span className="rounded-md bg-indigo-600 px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.08em] text-white">
                        Today
                      </span>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-[72px_repeat(7,minmax(150px,1fr))]">
            <div className="relative border-r border-[color:var(--line)]" style={{ height: DAY_COLUMN_HEIGHT }}>
              {gridLines.map((hour, index) => (
                <div className="absolute inset-x-0" key={hour} style={{ top: index * HOUR_HEIGHT }}>
                  <div className="border-t border-[color:var(--line)] pr-3 pt-2 text-right text-[0.7rem] font-medium text-slate-500">
                    {formatHourLabel(hour)}
                  </div>
                </div>
              ))}
            </div>

            {days.map((day, dayIndex) => {
              const isToday = isSameCalendarDay(day, today);
              const isWeekend = dayIndex >= 5;
              const blocksForDay = timeBlocks
                .filter((timeBlock) => differenceInCalendarDays(new Date(timeBlock.startAt), weekStart) === dayIndex)
                .sort((left, right) => new Date(left.startAt).getTime() - new Date(right.startAt).getTime());

              return (
                <div
                  className={`relative border-r border-[color:var(--line)] last:border-r-0 ${
                    isToday ? "bg-indigo-50/35" : isWeekend ? "bg-[color:var(--surface-muted)]" : ""
                  }`}
                  key={day.toISOString()}
                  style={{ height: DAY_COLUMN_HEIGHT }}
                >
                  {gridLines.slice(0, -1).map((hour, index) => (
                    <div
                      className="absolute inset-x-0 border-t border-[color:var(--line)]"
                      key={hour}
                      style={{ top: index * HOUR_HEIGHT }}
                    />
                  ))}

                  {isToday && nowOffset !== null ? (
                    <div className="pointer-events-none absolute inset-x-0 z-10" style={{ top: nowOffset }}>
                      <div className="relative border-t border-rose-400/80">
                        <span className="absolute -left-1 -top-[5px] h-2.5 w-2.5 rounded-full bg-rose-500 shadow-[0_0_0_3px_rgba(244,63,94,0.18)]" />
                      </div>
                    </div>
                  ) : null}

                  {blocksForDay.map((timeBlock) => {
                    const blockHeight = Math.max((getDurationMinutes(timeBlock) / 60) * HOUR_HEIGHT - 8, 30);
                    const blockTop = getBlockTop(timeBlock) + 4;
                    const color = getBlockColor(timeBlock, projectsById);
                    const isCompleted = timeBlock.completed;
                    const isLinked = Boolean(timeBlock.sourceId);
                    const supportingCopy =
                      timeBlock.note ??
                      (timeBlock.projectId ? projectsById.get(timeBlock.projectId)?.name : blockLabelByKind[timeBlock.kind]);

                    return (
                      <button
                        className={`group absolute left-2 right-2 overflow-hidden rounded-lg border pl-3.5 pr-3 py-2 text-left shadow-[var(--shadow-sm)] transition hover:shadow-[var(--shadow)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[color:var(--accent)] ${paletteByColor[color]} ${isCompleted ? "opacity-60" : ""}`}
                        key={timeBlock.id}
                        onClick={() => onEditTimeBlock(timeBlock)}
                        style={{ height: blockHeight, top: blockTop }}
                        type="button"
                      >
                        <span
                          className={`absolute inset-y-0 left-0 w-1.5 ${kindStripeClass[timeBlock.kind]} ${isCompleted ? "opacity-50" : ""}`}
                        />

                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="flex items-center gap-1 text-[0.62rem] font-semibold uppercase tracking-[0.16em] opacity-70">
                              {blockLabelByKind[timeBlock.kind]}
                              {isLinked ? <span title="Scheduled from your library">↳</span> : null}
                            </p>
                            <h3 className={`mt-0.5 text-sm font-semibold leading-5 ${isCompleted ? "line-through" : ""}`}>
                              {timeBlock.title}
                            </h3>
                          </div>

                          {isCompleted ? (
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/80 text-[0.7rem] font-bold text-emerald-700">
                              ✓
                            </span>
                          ) : null}
                        </div>

                        <p className="mt-1.5 text-[0.72rem] font-medium opacity-80">
                          {formatTimeRange(timeBlock.startAt, timeBlock.endAt)}
                        </p>

                        {blockHeight > 70 && supportingCopy ? (
                          <p className="mt-1 truncate text-[0.72rem] opacity-70">{supportingCopy}</p>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
