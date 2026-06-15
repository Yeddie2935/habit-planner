import type { ReactNode } from "react";

import { EmptyState } from "./EmptyState";
import { formatClockRange, formatDateInput, WEEKDAY_FULL_NAMES, WEEKDAY_SHORT_NAMES } from "../lib/date";
import type { LibraryEntityType } from "../lib/library";
import type {
  Commitment,
  Habit,
  Milestone,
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
  active: "bg-sky-50 text-sky-700 border border-sky-200",
  planned: "bg-amber-50 text-amber-700 border border-amber-200",
  maintenance: "bg-rose-50 text-rose-700 border border-rose-200"
};

const taskStatusClass: Record<TaskStatus, string> = {
  todo: "border border-[color:var(--line-strong)] bg-[color:var(--surface)] text-[color:var(--muted)]",
  scheduled: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  done: "bg-[color:var(--surface-muted)] text-[color:var(--muted)] border border-[color:var(--line)]"
};

interface SidebarPanelProps {
  snapshot: PlannerSnapshot;
  onCreateItem: (entityType: LibraryEntityType) => void;
  onCreateMilestone: (projectId: string) => void;
  onEditCommitment: (commitment: Commitment) => void;
  onEditHabit: (habit: Habit) => void;
  onEditMilestone: (milestone: Milestone) => void;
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
    <section className="section-card rounded-2xl p-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <h3 className="display-title text-base">{title}</h3>
          <span className="pill pill-neutral">{count}</span>
        </div>

        <button className="btn btn-ghost btn-sm" onClick={onAdd} type="button">
          + Add
        </button>
      </div>

      <div className="mt-3 space-y-2">
        {count > 0 ? children : <EmptyState message={emptyState} actionLabel="Add one" onAction={onAdd} />}
      </div>
    </section>
  );
}

const milestoneDateFormatter = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

function formatMilestoneDate(dueDate: string) {
  const [year, month, day] = dueDate.split("-").map(Number);
  return milestoneDateFormatter.format(new Date(year, month - 1, day));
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

function formatTaskMeta(task: Task, projectName?: string, milestoneName?: string) {
  const parts = [projectName ?? "Standalone task"];

  if (milestoneName) {
    parts.push(milestoneName);
  }

  parts.push(formatMinutes(task.estimatedMinutes));

  if (task.dueDate) {
    parts.push(`Due ${task.dueDate}`);
  }

  return parts.join(" · ");
}

export function SidebarPanel({
  snapshot,
  onCreateItem,
  onCreateMilestone,
  onEditCommitment,
  onEditHabit,
  onEditMilestone,
  onEditProject,
  onEditTask,
  onScheduleCommitment,
  onScheduleHabit,
  onScheduleTask
}: SidebarPanelProps) {
  const projectsById = new Map(snapshot.projects.map((project) => [project.id, project]));
  const milestonesById = new Map(snapshot.milestones.map((milestone) => [milestone.id, milestone]));
  const todayInput = formatDateInput(new Date());

  return (
    <div className="space-y-4">
      <section className="section-card rounded-2xl p-4">
        <p className="muted-copy text-[0.66rem] font-semibold uppercase tracking-[0.14em]">Library</p>
        <h2 className="display-title mt-1.5 text-lg leading-tight">Your reusable planning blocks</h2>
        <p className="muted-copy mt-1.5 text-sm leading-6">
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
        {snapshot.projects.map((project) => {
          const projectMilestones = snapshot.milestones.filter((milestone) => milestone.projectId === project.id);

          return (
            <article
              className="group rounded-xl border border-[color:var(--line)] bg-[color:var(--surface-muted)] px-3.5 py-2.5 transition hover:border-[color:var(--line-strong)]"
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

              <div className="mt-2.5 border-t border-[color:var(--line)] pt-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="muted-copy text-[0.66rem] font-semibold uppercase tracking-[0.12em]">Milestones</p>
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => onCreateMilestone(project.id)}
                    type="button"
                  >
                    + Milestone
                  </button>
                </div>

                {projectMilestones.length > 0 ? (
                  <ul className="mt-1.5 space-y-1">
                    {projectMilestones.map((milestone) => {
                      const overdue = !milestone.completed && milestone.dueDate < todayInput;

                      return (
                        <li key={milestone.id}>
                          <button
                            className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left transition hover:bg-[color:var(--surface)]"
                            onClick={() => onEditMilestone(milestone)}
                            type="button"
                          >
                            <span className="flex min-w-0 items-center gap-2">
                              <span
                                className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border text-[0.6rem] ${
                                  milestone.completed
                                    ? "border-emerald-300 bg-emerald-500 text-white"
                                    : "border-[color:var(--line-strong)]"
                                }`}
                              >
                                {milestone.completed ? "✓" : ""}
                              </span>
                              <span
                                className={`truncate text-xs font-medium ${
                                  milestone.completed ? "text-[color:var(--muted)] line-through" : "text-slate-800"
                                }`}
                              >
                                {milestone.title}
                              </span>
                            </span>
                            <span
                              className={`shrink-0 text-[0.7rem] font-medium ${
                                overdue ? "text-rose-600" : "text-[color:var(--muted)]"
                              }`}
                            >
                              {formatMilestoneDate(milestone.dueDate)}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="muted-copy mt-1.5 text-xs">No milestones yet.</p>
                )}
              </div>
            </article>
          );
        })}
      </Section>

      <Section
        count={snapshot.tasks.length}
        emptyState="No tasks yet."
        onAdd={() => onCreateItem("task")}
        title="Tasks"
      >
        {snapshot.tasks.map((task) => {
          const project = task.projectId ? projectsById.get(task.projectId) : undefined;
          const milestone = task.milestoneId ? milestonesById.get(task.milestoneId) : undefined;

          return (
            <article
              className="rounded-xl border border-[color:var(--line)] bg-[color:var(--surface-muted)] px-3.5 py-2.5 transition hover:border-[color:var(--line-strong)]"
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
                  <p className="muted-copy mt-1 text-xs">{formatTaskMeta(task, project?.name, milestone?.title)}</p>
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
            className="rounded-xl border border-[color:var(--line)] bg-[color:var(--surface-muted)] px-3.5 py-2.5 transition hover:border-[color:var(--line-strong)]"
            key={habit.id}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">{habit.name}</p>
                <p className="muted-copy mt-1 text-xs">
                  {habit.targetPerWeek}× per week · {formatMinutes(habit.defaultDurationMinutes)} each
                </p>
              </div>

              <span className="pill shrink-0 border border-emerald-200 bg-emerald-50 text-emerald-700">Habit</span>
            </div>

            <div className="mt-3 flex flex-wrap gap-1">
              {WEEKDAY_SHORT_NAMES.map((label, index) => {
                const active = habit.preferredDays.includes(index as (typeof habit.preferredDays)[number]);

                return (
                  <span
                    className={`rounded-md px-2 py-1 text-[0.66rem] font-semibold ${
                      active
                        ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border border-[color:var(--line)] bg-[color:var(--surface)] text-[color:var(--muted)]"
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
            className="rounded-xl border border-[color:var(--line)] bg-[color:var(--surface-muted)] px-3.5 py-2.5 transition hover:border-[color:var(--line-strong)]"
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

              <span className="pill shrink-0 border border-rose-200 bg-rose-50 text-rose-700">Fixed</span>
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
