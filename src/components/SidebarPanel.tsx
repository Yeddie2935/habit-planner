import type { ReactNode } from "react";

import { formatClockRange, WEEKDAY_FULL_NAMES, WEEKDAY_SHORT_NAMES } from "../lib/date";
import type { PlannerColor, PlannerSnapshot, ProjectStatus, TaskStatus } from "../types/planner";

const dotClassByColor: Record<PlannerColor, string> = {
  sky: "bg-sky-500",
  amber: "bg-amber-500",
  emerald: "bg-emerald-500",
  rose: "bg-rose-500",
  slate: "bg-slate-500"
};

const projectStatusClass: Record<ProjectStatus, string> = {
  active: "bg-sky-100 text-sky-900",
  planned: "bg-amber-100 text-amber-900",
  maintenance: "bg-rose-100 text-rose-900"
};

const taskStatusClass: Record<TaskStatus, string> = {
  todo: "border border-slate-200 bg-white text-slate-700",
  scheduled: "bg-emerald-100 text-emerald-900",
  done: "bg-slate-200 text-slate-700"
};

interface SidebarPanelProps {
  snapshot: PlannerSnapshot;
}

interface SectionProps {
  title: string;
  count: number;
  children: ReactNode;
}

function Section({ title, count, children }: SectionProps) {
  return (
    <section className="section-card rounded-[28px] p-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="display-title text-2xl">{title}</p>
          <p className="muted-copy mt-1 text-sm">Seeded context for future planning workflows.</p>
        </div>
        <span className="rounded-full bg-white/80 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-slate-700">
          {count}
        </span>
      </div>

      <div className="mt-4 space-y-3">{children}</div>
    </section>
  );
}

function formatMinutes(minutes: number) {
  if (minutes >= 60) {
    const hours = minutes / 60;
    return `${hours % 1 === 0 ? hours.toFixed(0) : hours.toFixed(1)}h`;
  }

  return `${minutes}m`;
}

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function SidebarPanel({ snapshot }: SidebarPanelProps) {
  const projectsById = new Map(snapshot.projects.map((project) => [project.id, project]));

  return (
    <div className="space-y-4">
      <section className="section-card rounded-[28px] p-5">
        <p className="muted-copy text-[0.65rem] font-semibold uppercase tracking-[0.28em]">Seed library</p>
        <h2 className="display-title mt-2 text-[2rem] leading-tight">
          The side panel keeps the week anchored to real responsibilities.
        </h2>
        <p className="muted-copy mt-3 text-sm leading-6">
          This foundation is intentionally read-only, but the structure is already split the way a real planner
          needs it: calendar on one side, planning inputs on the other.
        </p>
      </section>

      <Section count={snapshot.projects.length} title="Projects">
        {snapshot.projects.map((project) => (
          <article className="rounded-2xl bg-white/80 px-4 py-3" key={project.id}>
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className={`h-3 w-3 rounded-full ${dotClassByColor[project.color]}`} />
                <p className="truncate text-sm font-semibold text-slate-900">{project.name}</p>
              </div>

              <span
                className={`rounded-full px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.14em] ${projectStatusClass[project.status]}`}
              >
                {capitalize(project.status)}
              </span>
            </div>
          </article>
        ))}
      </Section>

      <Section count={snapshot.tasks.length} title="Tasks">
        {snapshot.tasks.map((task) => {
          const project = projectsById.get(task.projectId);

          return (
            <article className="rounded-2xl bg-white/80 px-4 py-3" key={task.id}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900">{task.title}</p>
                  <p className="muted-copy mt-1 text-xs">
                    {project?.name} · {formatMinutes(task.estimatedMinutes)}
                  </p>
                </div>

                <span
                  className={`rounded-full px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.14em] ${taskStatusClass[task.status]}`}
                >
                  {capitalize(task.status)}
                </span>
              </div>
            </article>
          );
        })}
      </Section>

      <Section count={snapshot.habits.length} title="Habits">
        {snapshot.habits.map((habit) => (
          <article className="rounded-2xl bg-white/80 px-4 py-3" key={habit.id}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-900">{habit.name}</p>
                <p className="muted-copy mt-1 text-xs">
                  {habit.targetPerWeek}x per week · default {formatMinutes(habit.defaultDurationMinutes)}
                </p>
              </div>

              <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-emerald-900">
                Habit
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {habit.preferredDays.map((weekday) => (
                <span
                  className="rounded-full bg-slate-100 px-2.5 py-1 text-[0.68rem] font-medium text-slate-700"
                  key={`${habit.id}-${weekday}`}
                >
                  {WEEKDAY_SHORT_NAMES[weekday]}
                </span>
              ))}
            </div>
          </article>
        ))}
      </Section>

      <Section count={snapshot.commitments.length} title="Commitments">
        {snapshot.commitments.map((commitment) => (
          <article className="rounded-2xl bg-white/80 px-4 py-3" key={commitment.id}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-900">{commitment.title}</p>
                <p className="muted-copy mt-1 text-xs">
                  {WEEKDAY_FULL_NAMES[commitment.weekday]} · {formatClockRange(commitment.startTime, commitment.endTime)}
                </p>
              </div>

              <span className="rounded-full bg-rose-100 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-rose-900">
                Fixed
              </span>
            </div>

            {commitment.location ? <p className="muted-copy mt-2 text-xs">{commitment.location}</p> : null}
          </article>
        ))}
      </Section>
    </div>
  );
}
