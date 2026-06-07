import type { ReactNode } from "react";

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
  todo: "border border-slate-200 bg-white text-slate-700",
  scheduled: "bg-emerald-100 text-emerald-900",
  done: "bg-slate-200 text-slate-700"
};

interface SidebarPanelProps {
  snapshot: PlannerSnapshot;
  onCreateItem: (entityType: LibraryEntityType) => void;
  onEditCommitment: (commitment: Commitment) => void;
  onEditHabit: (habit: Habit) => void;
  onEditProject: (project: Project) => void;
  onEditTask: (task: Task) => void;
}

interface SectionProps {
  title: string;
  count: number;
  addLabel: string;
  emptyState: string;
  onAdd: () => void;
  children: ReactNode;
}

function Section({ title, count, addLabel, emptyState, onAdd, children }: SectionProps) {
  return (
    <section className="section-card rounded-[28px] p-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="display-title text-2xl">{title}</p>
          <p className="muted-copy mt-1 text-sm">Editable library data that persists across refreshes.</p>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full bg-white/80 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-slate-700">
            {count}
          </span>
          <button
            className="rounded-full bg-slate-900 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:-translate-y-0.5"
            onClick={onAdd}
            type="button"
          >
            {addLabel}
          </button>
        </div>
      </div>

      <div className="mt-4 space-y-3">{count > 0 ? children : <p className="muted-copy text-sm">{emptyState}</p>}</div>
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
  onEditTask
}: SidebarPanelProps) {
  const projectsById = new Map(snapshot.projects.map((project) => [project.id, project]));

  return (
    <div className="space-y-4">
      <section className="section-card rounded-[28px] p-5">
        <p className="muted-copy text-[0.65rem] font-semibold uppercase tracking-[0.28em]">Manage library</p>
        <h2 className="display-title mt-2 text-[2rem] leading-tight">
          The side panel now owns the reusable planning data behind the week.
        </h2>
        <p className="muted-copy mt-3 text-sm leading-6">
          Create and edit projects, tasks, habits, and commitments here. Weekly time blocks still stay separate,
          so library changes do not rewrite existing calendar blocks behind your back.
        </p>
      </section>

      <Section
        addLabel="Add"
        count={snapshot.projects.length}
        emptyState="No projects yet."
        onAdd={() => onCreateItem("project")}
        title="Projects"
      >
        {snapshot.projects.map((project) => (
          <article className="rounded-2xl bg-white/80 px-4 py-3" key={project.id}>
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className={`h-3 w-3 rounded-full ${dotClassByColor[project.color]}`} />
                <p className="truncate text-sm font-semibold text-slate-900">{project.name}</p>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.14em] ${projectStatusClass[project.status]}`}
                >
                  {capitalize(project.status)}
                </span>
                <button
                  className="ghost-button rounded-full px-3 py-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-slate-800"
                  onClick={() => onEditProject(project)}
                  type="button"
                >
                  Edit
                </button>
              </div>
            </div>
          </article>
        ))}
      </Section>

      <Section
        addLabel="Add"
        count={snapshot.tasks.length}
        emptyState="No tasks yet."
        onAdd={() => onCreateItem("task")}
        title="Tasks"
      >
        {snapshot.tasks.map((task) => {
          const project = task.projectId ? projectsById.get(task.projectId) : undefined;

          return (
            <article className="rounded-2xl bg-white/80 px-4 py-3" key={task.id}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900">{task.title}</p>
                  <p className="muted-copy mt-1 text-xs">{formatTaskMeta(task, project?.name)}</p>
                  {task.note ? <p className="muted-copy mt-2 line-clamp-2 text-xs">{task.note}</p> : null}
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.14em] ${taskStatusClass[task.status]}`}
                  >
                    {capitalize(task.status)}
                  </span>
                  <button
                    className="ghost-button rounded-full px-3 py-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-slate-800"
                    onClick={() => onEditTask(task)}
                    type="button"
                  >
                    Edit
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </Section>

      <Section
        addLabel="Add"
        count={snapshot.habits.length}
        emptyState="No habits yet."
        onAdd={() => onCreateItem("habit")}
        title="Habits"
      >
        {snapshot.habits.map((habit) => (
          <article className="rounded-2xl bg-white/80 px-4 py-3" key={habit.id}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-900">{habit.name}</p>
                <p className="muted-copy mt-1 text-xs">
                  {habit.targetPerWeek}x per week · default {formatMinutes(habit.defaultDurationMinutes)}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-emerald-900">
                  Habit
                </span>
                <button
                  className="ghost-button rounded-full px-3 py-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-slate-800"
                  onClick={() => onEditHabit(habit)}
                  type="button"
                >
                  Edit
                </button>
              </div>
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

      <Section
        addLabel="Add"
        count={snapshot.commitments.length}
        emptyState="No commitments yet."
        onAdd={() => onCreateItem("commitment")}
        title="Commitments"
      >
        {snapshot.commitments.map((commitment) => (
          <article className="rounded-2xl bg-white/80 px-4 py-3" key={commitment.id}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-900">{commitment.title}</p>
                <p className="muted-copy mt-1 text-xs">
                  {WEEKDAY_FULL_NAMES[commitment.weekday]} · {formatClockRange(commitment.startTime, commitment.endTime)}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="rounded-full bg-rose-100 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-rose-900">
                  Fixed
                </span>
                <button
                  className="ghost-button rounded-full px-3 py-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-slate-800"
                  onClick={() => onEditCommitment(commitment)}
                  type="button"
                >
                  Edit
                </button>
              </div>
            </div>

            {commitment.location ? <p className="muted-copy mt-2 text-xs">{commitment.location}</p> : null}
          </article>
        ))}
      </Section>
    </div>
  );
}
