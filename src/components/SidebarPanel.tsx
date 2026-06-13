import type { ReactNode } from "react";

import { EmptyState } from "./EmptyState";
import { formatClockRange, WEEKDAY_FULL_NAMES, WEEKDAY_SHORT_NAMES } from "../lib/date";
import type { LibraryEntityType } from "../lib/library";
import type {
  Commitment,
  Habit,
  PlannerColor,
  PlannerSnapshot,
  Project,
  ProjectStatus,
  Task,
  TaskStatus
} from "../types/planner";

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
  todo: "border border-slate-200 bg-white text-slate-600",
  scheduled: "bg-emerald-100 text-emerald-900",
  done: "bg-slate-200 text-slate-600"
};

interface SidebarPanelProps {
  snapshot: PlannerSnapshot;
  onCreateItem: (entityType: LibraryEntityType) => void;
  onEditCommitment: (commitment: Commitment) => void;
  onEditHabit: (habit: Habit) => void;
  onEditProject: (project: Project) => void;
  onEditTask: (task: Task) => void;
  onScheduleCommitment: (commitment: Commitment) => void;
  onScheduleHabit: (habit: Habit) => void;
  onScheduleTask: (task: Task) => void;
}

interface SectionProps {
  title: string;
  count: number;
  emptyState: string;
  onAdd: () => void;
  children: ReactNode;
}

function Section({ title, count, emptyState, onAdd, children }: SectionProps) {
  return (
    <section className="section-card rounded-[28px] p-5">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <h3 className="display-title text-xl">{title}</h3>
          <span className="pill pill-neutral">{count}</span>
        </div>

        <button className="btn btn-primary btn-sm" onClick={onAdd} type="button">
          + Add
        </button>
      </div>

      <div className="mt-4 space-y-2.5">
        {count > 0 ? children : <EmptyState message={emptyState} actionLabel="Add one" onAction={onAdd} />}
      </div>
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

function formatTaskMeta(task: Task, projectName?: string) {
  const parts = [projectName ?? "Standalone task", formatMinutes(task.estimatedMinutes)];

  if (task.dueDate) {
    parts.push(`Due ${task.dueDate}`);
  }

  return parts.join(" · ");
}

export function SidebarPanel({
  snapshot,
  onCreateItem,
  onEditCommitment,
  onEditHabit,
  onEditProject,
  onEditTask,
  onScheduleCommitment,
  onScheduleHabit,
  onScheduleTask
}: SidebarPanelProps) {
  const projectsById = new Map(snapshot.projects.map((project) => [project.id, project]));

  return (
    <div className="space-y-4">
      <section className="section-card rounded-[28px] p-5">
        <p className="muted-copy text-[0.65rem] font-semibold uppercase tracking-[0.28em]">Library</p>
        <h2 className="display-title mt-2 text-2xl leading-tight">Your reusable planning blocks</h2>
        <p className="muted-copy mt-2 text-sm leading-6">
          Projects, tasks, habits, and commitments live here. Schedule any of them into the week — editing the
          library never rewrites blocks already on the calendar.
        </p>
      </section>

      <Section
        count={snapshot.projects.length}
        emptyState="No projects yet."
        onAdd={() => onCreateItem("project")}
        title="Projects"
      >
        {snapshot.projects.map((project) => (
          <article
            className="group rounded-2xl border border-transparent bg-white/80 px-4 py-3 transition hover:border-[color:var(--line)]"
            key={project.id}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${dotClassByColor[project.color]}`} />
                <p className="truncate text-sm font-semibold text-slate-900">{project.name}</p>
              </div>

              <div className="flex items-center gap-2">
                <span className={`pill ${projectStatusClass[project.status]}`}>{capitalize(project.status)}</span>
                <button className="btn btn-ghost btn-sm" onClick={() => onEditProject(project)} type="button">
                  Edit
                </button>
              </div>
            </div>
          </article>
        ))}
      </Section>

      <Section
        count={snapshot.tasks.length}
        emptyState="No tasks yet."
        onAdd={() => onCreateItem("task")}
        title="Tasks"
      >
        {snapshot.tasks.map((task) => {
          const project = task.projectId ? projectsById.get(task.projectId) : undefined;

          return (
            <article
              className="rounded-2xl border border-transparent bg-white/80 px-4 py-3 transition hover:border-[color:var(--line)]"
              key={task.id}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    {project ? (
                      <span className={`h-2 w-2 shrink-0 rounded-full ${dotClassByColor[project.color]}`} />
                    ) : null}
                    <p className="truncate text-sm font-semibold text-slate-900">{task.title}</p>
                  </div>
                  <p className="muted-copy mt-1 text-xs">{formatTaskMeta(task, project?.name)}</p>
                  {task.note ? <p className="muted-copy mt-2 line-clamp-2 text-xs">{task.note}</p> : null}
                </div>

                <span className={`pill shrink-0 ${taskStatusClass[task.status]}`}>{capitalize(task.status)}</span>
              </div>

              <div className="mt-3 flex justify-end gap-2">
                <button className="btn btn-ghost btn-sm" onClick={() => onEditTask(task)} type="button">
                  Edit
                </button>
                <button className="btn btn-primary btn-sm" onClick={() => onScheduleTask(task)} type="button">
                  Schedule
                </button>
              </div>
            </article>
          );
        })}
      </Section>

      <Section
        count={snapshot.habits.length}
        emptyState="No habits yet."
        onAdd={() => onCreateItem("habit")}
        title="Habits"
      >
        {snapshot.habits.map((habit) => (
          <article
            className="rounded-2xl border border-transparent bg-white/80 px-4 py-3 transition hover:border-[color:var(--line)]"
            key={habit.id}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">{habit.name}</p>
                <p className="muted-copy mt-1 text-xs">
                  {habit.targetPerWeek}× per week · {formatMinutes(habit.defaultDurationMinutes)} each
                </p>
              </div>

              <span className="pill shrink-0 bg-emerald-100 text-emerald-900">Habit</span>
            </div>

            <div className="mt-3 flex flex-wrap gap-1">
              {WEEKDAY_SHORT_NAMES.map((label, index) => {
                const active = habit.preferredDays.includes(index as (typeof habit.preferredDays)[number]);

                return (
                  <span
                    className={`rounded-lg px-2 py-1 text-[0.66rem] font-semibold ${
                      active ? "bg-emerald-100 text-emerald-900" : "bg-slate-100/70 text-slate-400"
                    }`}
                    key={`${habit.id}-${label}`}
                  >
                    {label}
                  </span>
                );
              })}
            </div>

            <div className="mt-3 flex justify-end gap-2">
              <button className="btn btn-ghost btn-sm" onClick={() => onEditHabit(habit)} type="button">
                Edit
              </button>
              <button className="btn btn-primary btn-sm" onClick={() => onScheduleHabit(habit)} type="button">
                Schedule
              </button>
            </div>
          </article>
        ))}
      </Section>

      <Section
        count={snapshot.commitments.length}
        emptyState="No commitments yet."
        onAdd={() => onCreateItem("commitment")}
        title="Commitments"
      >
        {snapshot.commitments.map((commitment) => (
          <article
            className="rounded-2xl border border-transparent bg-white/80 px-4 py-3 transition hover:border-[color:var(--line)]"
            key={commitment.id}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">{commitment.title}</p>
                <p className="muted-copy mt-1 text-xs">
                  {WEEKDAY_FULL_NAMES[commitment.weekday]} · {formatClockRange(commitment.startTime, commitment.endTime)}
                </p>
                {commitment.location ? <p className="muted-copy mt-1 text-xs">{commitment.location}</p> : null}
              </div>

              <span className="pill shrink-0 bg-rose-100 text-rose-900">Fixed</span>
            </div>

            <div className="mt-3 flex justify-end gap-2">
              <button className="btn btn-ghost btn-sm" onClick={() => onEditCommitment(commitment)} type="button">
                Edit
              </button>
              <button className="btn btn-primary btn-sm" onClick={() => onScheduleCommitment(commitment)} type="button">
                Schedule
              </button>
            </div>
          </article>
        ))}
      </Section>
    </div>
  );
}
