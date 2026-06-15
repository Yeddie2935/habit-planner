import { useEffect, useMemo, useState } from "react";

import { WEEKDAY_FULL_NAMES, WEEKDAY_SHORT_NAMES } from "../lib/date";
import {
  buildCommitmentFromValues,
  buildHabitFromValues,
  buildMilestoneFromValues,
  buildProjectFromValues,
  buildTaskFromValues,
  createCommitmentValuesFromItem,
  createDefaultCommitmentValues,
  createDefaultHabitValues,
  createDefaultMilestoneValues,
  createDefaultProjectValues,
  createDefaultTaskValues,
  createHabitValuesFromItem,
  createMilestoneValuesFromItem,
  createProjectValuesFromItem,
  createTaskValuesFromItem,
  getProjectDeletionBlocker,
  PROJECT_COLOR_OPTIONS,
  PROJECT_STATUS_OPTIONS,
  TASK_STATUS_OPTIONS,
  validateCommitmentValues,
  validateHabitValues,
  validateMilestoneValues,
  validateProjectValues,
  validateTaskValues
} from "../lib/library";
import type {
  CommitmentFormValues,
  HabitFormValues,
  LibraryEntityType,
  LibraryItem,
  MilestoneFormValues,
  ProjectFormValues,
  TaskFormValues
} from "../lib/library";
import type { Commitment, Habit, Milestone, PlannerLibraryData, Project, Task, Weekday } from "../types/planner";

interface LibraryItemModalProps {
  open: boolean;
  mode: "create" | "edit";
  entityType: LibraryEntityType;
  editingItem: LibraryItem | null;
  library: PlannerLibraryData;
  defaultProjectId?: string;
  onClose: () => void;
  onSave: (entityType: LibraryEntityType, item: LibraryItem) => void;
  onDelete: (entityType: LibraryEntityType, itemId: string) => void;
}

type FormErrors = Record<string, string | undefined>;

function getEntityLabel(entityType: LibraryEntityType) {
  switch (entityType) {
    case "project":
      return "project";
    case "milestone":
      return "milestone";
    case "task":
      return "task";
    case "habit":
      return "habit";
    case "commitment":
      return "commitment";
  }
}

export function LibraryItemModal({
  open,
  mode,
  entityType,
  editingItem,
  library,
  defaultProjectId,
  onClose,
  onSave,
  onDelete
}: LibraryItemModalProps) {
  const [projectValues, setProjectValues] = useState<ProjectFormValues>(createDefaultProjectValues);
  const [milestoneValues, setMilestoneValues] = useState<MilestoneFormValues>(createDefaultMilestoneValues);
  const [taskValues, setTaskValues] = useState<TaskFormValues>(createDefaultTaskValues);
  const [habitValues, setHabitValues] = useState<HabitFormValues>(createDefaultHabitValues);
  const [commitmentValues, setCommitmentValues] = useState<CommitmentFormValues>(createDefaultCommitmentValues);
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (!open) {
      return;
    }

    switch (entityType) {
      case "project":
        setProjectValues(
          mode === "edit" && editingItem ? createProjectValuesFromItem(editingItem as Project) : createDefaultProjectValues()
        );
        break;
      case "milestone":
        setMilestoneValues(
          mode === "edit" && editingItem
            ? createMilestoneValuesFromItem(editingItem as Milestone)
            : createDefaultMilestoneValues(defaultProjectId)
        );
        break;
      case "task":
        setTaskValues(mode === "edit" && editingItem ? createTaskValuesFromItem(editingItem as Task) : createDefaultTaskValues());
        break;
      case "habit":
        setHabitValues(
          mode === "edit" && editingItem ? createHabitValuesFromItem(editingItem as Habit) : createDefaultHabitValues()
        );
        break;
      case "commitment":
        setCommitmentValues(
          mode === "edit" && editingItem
            ? createCommitmentValuesFromItem(editingItem as Commitment)
            : createDefaultCommitmentValues()
        );
        break;
    }

    setErrors({});
  }, [defaultProjectId, editingItem, entityType, mode, open]);

  useEffect(() => {
    if (!open) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, open]);

  const projectDeletionBlocker = useMemo(() => {
    if (entityType !== "project" || mode !== "edit" || !editingItem) {
      return null;
    }

    return getProjectDeletionBlocker((editingItem as Project).id, library.tasks);
  }, [editingItem, entityType, library.tasks, mode]);

  if (!open) {
    return null;
  }

  function clearError(field: string) {
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function toggleHabitDay(weekday: Weekday) {
    setHabitValues((current) => {
      const alreadySelected = current.preferredDays.includes(weekday);

      return {
        ...current,
        preferredDays: alreadySelected
          ? current.preferredDays.filter((day) => day !== weekday)
          : [...current.preferredDays, weekday]
      };
    });
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    switch (entityType) {
      case "project": {
        const nextErrors = validateProjectValues(projectValues);
        setErrors(nextErrors);

        if (Object.keys(nextErrors).length > 0) {
          return;
        }

        onSave(entityType, buildProjectFromValues(projectValues, editingItem as Project | undefined));
        return;
      }
      case "milestone": {
        const nextErrors = validateMilestoneValues(milestoneValues);
        setErrors(nextErrors);

        if (Object.keys(nextErrors).length > 0) {
          return;
        }

        onSave(entityType, buildMilestoneFromValues(milestoneValues, editingItem as Milestone | undefined));
        return;
      }
      case "task": {
        const nextErrors = validateTaskValues(taskValues);
        setErrors(nextErrors);

        if (Object.keys(nextErrors).length > 0) {
          return;
        }

        onSave(entityType, buildTaskFromValues(taskValues, editingItem as Task | undefined));
        return;
      }
      case "habit": {
        const nextErrors = validateHabitValues(habitValues);
        setErrors(nextErrors);

        if (Object.keys(nextErrors).length > 0) {
          return;
        }

        onSave(entityType, buildHabitFromValues(habitValues, editingItem as Habit | undefined));
        return;
      }
      case "commitment": {
        const nextErrors = validateCommitmentValues(commitmentValues);
        setErrors(nextErrors);

        if (Object.keys(nextErrors).length > 0) {
          return;
        }

        onSave(entityType, buildCommitmentFromValues(commitmentValues, editingItem as Commitment | undefined));
      }
    }
  }

  function handleDelete() {
    if (!editingItem) {
      return;
    }

    if (entityType === "project" && projectDeletionBlocker) {
      return;
    }

    onDelete(entityType, editingItem.id);
  }

  const entityLabel = getEntityLabel(entityType);
  const taskProjectMilestones = taskValues.projectId
    ? library.milestones.filter((milestone) => milestone.projectId === taskValues.projectId)
    : [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(15,23,42,0.4)] px-4 py-8 backdrop-blur-sm">
      <div className="panel-surface w-full max-w-3xl rounded-2xl p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="muted-copy text-[0.66rem] font-semibold uppercase tracking-[0.14em]">
              {mode === "edit" ? `Edit ${entityLabel}` : `Create ${entityLabel}`}
            </p>
            <h2 className="display-title mt-1.5 text-xl">
              {mode === "edit" ? `Adjust this ${entityLabel}.` : `Add a new ${entityLabel}.`}
            </h2>
            <p className="muted-copy mt-1.5 text-sm leading-6">
              Library items persist across refreshes and future planning sessions, while time blocks remain week-specific.
            </p>
          </div>

          <button className="btn btn-ghost" onClick={onClose} type="button">
            Close
          </button>
        </div>

        <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
          {entityType === "project" ? (
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="sm:col-span-2">
                <span className="field-label">Name</span>
                <input
                  className="input"
                  onChange={(event) => {
                    setProjectValues((current) => ({ ...current, name: event.target.value }));
                    clearError("name");
                  }}
                  placeholder="Tempo Product"
                  type="text"
                  value={projectValues.name}
                />
                {errors.name ? <p className="mt-2 text-sm text-rose-700">{errors.name}</p> : null}
              </label>

              <label>
                <span className="field-label">Color</span>
                <select
                  className="input"
                  onChange={(event) => setProjectValues((current) => ({ ...current, color: event.target.value as Project["color"] }))}
                  value={projectValues.color}
                >
                  {PROJECT_COLOR_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span className="field-label">Status</span>
                <select
                  className="input"
                  onChange={(event) =>
                    setProjectValues((current) => ({ ...current, status: event.target.value as Project["status"] }))
                  }
                  value={projectValues.status}
                >
                  {PROJECT_STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          ) : null}

          {entityType === "milestone" ? (
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="sm:col-span-2">
                <span className="field-label">Title</span>
                <input
                  className="input"
                  onChange={(event) => {
                    setMilestoneValues((current) => ({ ...current, title: event.target.value }));
                    clearError("title");
                  }}
                  placeholder="Private beta launch"
                  type="text"
                  value={milestoneValues.title}
                />
                {errors.title ? <p className="field-error">{errors.title}</p> : null}
              </label>

              <label>
                <span className="field-label">Project</span>
                <select
                  className="input"
                  onChange={(event) => {
                    setMilestoneValues((current) => ({ ...current, projectId: event.target.value }));
                    clearError("projectId");
                  }}
                  value={milestoneValues.projectId}
                >
                  <option value="">Select a project</option>
                  {library.projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
                {errors.projectId ? <p className="field-error">{errors.projectId}</p> : null}
              </label>

              <label>
                <span className="field-label">Due date</span>
                <input
                  className="input"
                  onChange={(event) => {
                    setMilestoneValues((current) => ({ ...current, dueDate: event.target.value }));
                    clearError("dueDate");
                  }}
                  type="date"
                  value={milestoneValues.dueDate}
                />
                {errors.dueDate ? <p className="field-error">{errors.dueDate}</p> : null}
              </label>

              <label className="flex cursor-pointer items-center gap-3 sm:col-span-2">
                <input
                  checked={milestoneValues.completed}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-400"
                  onChange={(event) =>
                    setMilestoneValues((current) => ({ ...current, completed: event.target.checked }))
                  }
                  type="checkbox"
                />
                <span className="text-sm font-medium text-[color:var(--ink)]">Mark this milestone complete</span>
              </label>
            </div>
          ) : null}

          {entityType === "task" ? (
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="sm:col-span-2">
                <span className="field-label">Title</span>
                <input
                  className="input"
                  onChange={(event) => {
                    setTaskValues((current) => ({ ...current, title: event.target.value }));
                    clearError("title");
                  }}
                  placeholder="Write kickoff notes"
                  type="text"
                  value={taskValues.title}
                />
                {errors.title ? <p className="mt-2 text-sm text-rose-700">{errors.title}</p> : null}
              </label>

              <label>
                <span className="field-label">Project</span>
                <select
                  className="input"
                  onChange={(event) =>
                    setTaskValues((current) => ({ ...current, projectId: event.target.value, milestoneId: "" }))
                  }
                  value={taskValues.projectId}
                >
                  <option value="">No project</option>
                  {library.projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span className="field-label">Milestone</span>
                <select
                  className="input"
                  disabled={!taskValues.projectId || taskProjectMilestones.length === 0}
                  onChange={(event) => setTaskValues((current) => ({ ...current, milestoneId: event.target.value }))}
                  value={taskValues.milestoneId}
                >
                  <option value="">No milestone</option>
                  {taskProjectMilestones.map((milestone) => (
                    <option key={milestone.id} value={milestone.id}>
                      {milestone.title}
                    </option>
                  ))}
                </select>
                {taskValues.projectId && taskProjectMilestones.length === 0 ? (
                  <p className="muted-copy mt-1.5 text-xs">This project has no milestones yet.</p>
                ) : !taskValues.projectId ? (
                  <p className="muted-copy mt-1.5 text-xs">Pick a project to choose a milestone.</p>
                ) : null}
              </label>

              <label>
                <span className="field-label">Estimated minutes</span>
                <input
                  className="input"
                  min="1"
                  onChange={(event) => {
                    setTaskValues((current) => ({ ...current, estimatedMinutes: event.target.value }));
                    clearError("estimatedMinutes");
                  }}
                  type="number"
                  value={taskValues.estimatedMinutes}
                />
                {errors.estimatedMinutes ? (
                  <p className="field-error">{errors.estimatedMinutes}</p>
                ) : null}
              </label>

              <label>
                <span className="field-label">Status</span>
                <select
                  className="input"
                  onChange={(event) => setTaskValues((current) => ({ ...current, status: event.target.value as Task["status"] }))}
                  value={taskValues.status}
                >
                  {TASK_STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span className="field-label">Due date</span>
                <input
                  className="input"
                  onChange={(event) => setTaskValues((current) => ({ ...current, dueDate: event.target.value }))}
                  type="date"
                  value={taskValues.dueDate}
                />
              </label>

              <label className="sm:col-span-2">
                <span className="field-label">Notes</span>
                <textarea
                  className="input min-h-28"
                  onChange={(event) => setTaskValues((current) => ({ ...current, note: event.target.value }))}
                  placeholder="Optional task context"
                  value={taskValues.note}
                />
              </label>
            </div>
          ) : null}

          {entityType === "habit" ? (
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="sm:col-span-2">
                <span className="field-label">Name</span>
                <input
                  className="input"
                  onChange={(event) => {
                    setHabitValues((current) => ({ ...current, name: event.target.value }));
                    clearError("name");
                  }}
                  placeholder="Movement block"
                  type="text"
                  value={habitValues.name}
                />
                {errors.name ? <p className="mt-2 text-sm text-rose-700">{errors.name}</p> : null}
              </label>

              <label>
                <span className="field-label">Target per week</span>
                <input
                  className="input"
                  min="1"
                  onChange={(event) => {
                    setHabitValues((current) => ({ ...current, targetPerWeek: event.target.value }));
                    clearError("targetPerWeek");
                  }}
                  type="number"
                  value={habitValues.targetPerWeek}
                />
                {errors.targetPerWeek ? (
                  <p className="field-error">{errors.targetPerWeek}</p>
                ) : null}
              </label>

              <label>
                <span className="field-label">Default duration minutes</span>
                <input
                  className="input"
                  min="1"
                  onChange={(event) => {
                    setHabitValues((current) => ({ ...current, defaultDurationMinutes: event.target.value }));
                    clearError("defaultDurationMinutes");
                  }}
                  type="number"
                  value={habitValues.defaultDurationMinutes}
                />
                {errors.defaultDurationMinutes ? (
                  <p className="field-error">{errors.defaultDurationMinutes}</p>
                ) : null}
              </label>

              <div className="sm:col-span-2">
                <span className="field-label">Preferred days</span>
                <div className="flex flex-wrap gap-2">
                  {WEEKDAY_SHORT_NAMES.map((label, index) => {
                    const active = habitValues.preferredDays.includes(index as Weekday);

                    return (
                      <button
                        className={`btn btn-sm ${active ? "btn-primary" : "btn-ghost"}`}
                        key={label}
                        onClick={() => toggleHabitDay(index as Weekday)}
                        type="button"
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : null}

          {entityType === "commitment" ? (
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="sm:col-span-2">
                <span className="field-label">Title</span>
                <input
                  className="input"
                  onChange={(event) => {
                    setCommitmentValues((current) => ({ ...current, title: event.target.value }));
                    clearError("title");
                  }}
                  placeholder="Team kickoff"
                  type="text"
                  value={commitmentValues.title}
                />
                {errors.title ? <p className="mt-2 text-sm text-rose-700">{errors.title}</p> : null}
              </label>

              <label>
                <span className="field-label">Weekday</span>
                <select
                  className="input"
                  onChange={(event) =>
                    setCommitmentValues((current) => ({ ...current, weekday: Number(event.target.value) as Weekday }))
                  }
                  value={commitmentValues.weekday}
                >
                  {WEEKDAY_FULL_NAMES.map((label, index) => (
                    <option key={label} value={index}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span className="field-label">Location</span>
                <input
                  className="input"
                  onChange={(event) => setCommitmentValues((current) => ({ ...current, location: event.target.value }))}
                  placeholder="Zoom or Home"
                  type="text"
                  value={commitmentValues.location}
                />
              </label>

              <label>
                <span className="field-label">Start time</span>
                <input
                  className="input"
                  onChange={(event) => {
                    setCommitmentValues((current) => ({ ...current, startTime: event.target.value }));
                    clearError("timeRange");
                  }}
                  type="time"
                  value={commitmentValues.startTime}
                />
              </label>

              <label>
                <span className="field-label">End time</span>
                <input
                  className="input"
                  onChange={(event) => {
                    setCommitmentValues((current) => ({ ...current, endTime: event.target.value }));
                    clearError("timeRange");
                  }}
                  type="time"
                  value={commitmentValues.endTime}
                />
              </label>
            </div>
          ) : null}

          {errors.timeRange ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              {errors.timeRange}
            </div>
          ) : null}

          {entityType === "project" && projectDeletionBlocker ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              {projectDeletionBlocker}
            </div>
          ) : null}

          <div className="flex flex-col gap-3 border-t border-[color:var(--line)] pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              {mode === "edit" && editingItem ? (
                <button
                  className="btn btn-danger"
                  disabled={entityType === "project" && Boolean(projectDeletionBlocker)}
                  onClick={handleDelete}
                  type="button"
                >
                  Delete {entityLabel}
                </button>
              ) : (
                <p className="muted-copy text-sm">Library changes persist independently from weekly time blocks.</p>
              )}
            </div>

            <div className="flex flex-wrap justify-end gap-3">
              <button className="btn btn-ghost" onClick={onClose} type="button">
                Cancel
              </button>
              <button className="btn btn-primary btn-lg" type="submit">
                {mode === "edit" ? "Save changes" : `Create ${entityLabel}`}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
