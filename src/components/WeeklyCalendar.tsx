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
  sky: "border-sky-300 bg-sky-100/90 text-sky-950",
  amber: "border-amber-300 bg-amber-100/90 text-amber-950",
  emerald: "border-emerald-300 bg-emerald-100/90 text-emerald-950",
  rose: "border-rose-300 bg-rose-100/90 text-rose-950",
  slate: "border-slate-300 bg-slate-100/95 text-slate-900"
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
  focus: "bg-indigo-400",
  break: "bg-amber-500",
  custom: "bg-stone-400"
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
    <section className="section-card overflow-hidden rounded-[32px]">
      <div className="flex flex-col gap-4 border-b border-[color:var(--line)] px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="muted-copy text-[0.65rem] font-semibold uppercase tracking-[0.28em]">Week canvas</p>
          <h2 className="display-title mt-1.5 text-2xl sm:text-[1.75rem]">Week at a glance</h2>
          <p className="muted-copy mt-1 text-sm">
            {timeBlocks.length} {timeBlocks.length === 1 ? "block" : "blocks"} · {formatPlannedHours(timeBlocks)}
          </p>
        </div>

        <button className="btn btn-primary btn-lg self-start sm:self-auto" onClick={onAddTimeBlock} type="button">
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
                    isToday ? "bg-sky-50/70" : isWeekend ? "bg-white/30" : ""
                  }`}
                >
                  <p
                    className={`text-[0.72rem] font-semibold uppercase tracking-[0.2em] ${
                      isToday ? "text-sky-700" : "muted-copy"
                    }`}
                  >
                    {WEEKDAY_SHORT_NAMES[dayIndex]}
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <span className={`display-title text-3xl ${isToday ? "text-sky-900" : "text-slate-900"}`}>
                      {day.getDate()}
                    </span>
                    {isToday ? (
                      <span className="rounded-full bg-sky-500 px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-white">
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
                    isToday ? "bg-sky-50/45" : isWeekend ? "bg-white/24" : ""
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
                        className={`group absolute left-2 right-2 overflow-hidden rounded-xl border pl-4 pr-3 py-2 text-left shadow-[0_8px_18px_rgba(48,42,31,0.08)] transition hover:-translate-y-0.5 hover:shadow-[0_12px_24px_rgba(48,42,31,0.12)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 ${paletteByColor[color]} ${isCompleted ? "opacity-65" : ""}`}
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
