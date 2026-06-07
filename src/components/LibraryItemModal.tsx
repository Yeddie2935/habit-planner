import { useEffect, useMemo, useState } from "react";

import { WEEKDAY_FULL_NAMES, WEEKDAY_SHORT_NAMES } from "../lib/date";
import {
  buildCommitmentFromValues,
  buildHabitFromValues,
  buildProjectFromValues,
  buildTaskFromValues,
  createCommitmentValuesFromItem,
  createDefaultCommitmentValues,
  createDefaultHabitValues,
  createDefaultProjectValues,
  createDefaultTaskValues,
  createHabitValuesFromItem,
  createProjectValuesFromItem,
  createTaskValuesFromItem,
  getProjectDeletionBlocker,
  PROJECT_COLOR_OPTIONS,
  PROJECT_STATUS_OPTIONS,
  TASK_STATUS_OPTIONS,
  validateCommitmentValues,
  validateHabitValues,
  validateProjectValues,
  validateTaskValues
} from "../lib/library";
import type {
  CommitmentFormValues,
  HabitFormValues,
  LibraryEntityType,
  LibraryItem,
  ProjectFormValues,
  TaskFormValues
} from "../lib/library";
import type { Commitment, Habit, PlannerLibraryData, Project, Task, Weekday } from "../types/planner";

interface LibraryItemModalProps {
  open: boolean;
  mode: "create" | "edit";
  entityType: LibraryEntityType;
  editingItem: LibraryItem | null;
  library: PlannerLibraryData;
  onClose: () => void;
  onSave: (entityType: LibraryEntityType, item: LibraryItem) => void;
  onDelete: (entityType: LibraryEntityType, itemId: string) => void;
}

type FormErrors = Record<string, string | undefined>;

function getEntityLabel(entityType: LibraryEntityType) {
  switch (entityType) {
    case "project":
      return "project";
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
  onClose,
  onSave,
  onDelete
}: LibraryItemModalProps) {
  const [projectValues, setProjectValues] = useState<ProjectFormValues>(createDefaultProjectValues);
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
  }, [editingItem, entityType, mode, open]);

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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(20,17,13,0.48)] px-4 py-8 backdrop-blur-sm">
      <div className="panel-surface w-full max-w-3xl rounded-[30px] p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="muted-copy text-[0.65rem] font-semibold uppercase tracking-[0.28em]">
              {mode === "edit" ? `Edit ${entityLabel}` : `Create ${entityLabel}`}
            </p>
            <h2 className="display-title mt-2 text-3xl">
              {mode === "edit" ? `Adjust this ${entityLabel}.` : `Add a new ${entityLabel}.`}
            </h2>
            <p className="muted-copy mt-2 text-sm leading-6">
              Library items persist across refreshes and future planning sessions, while time blocks remain week-specific.
            </p>
          </div>

          <button
            className="ghost-button rounded-full px-4 py-2 text-sm font-semibold text-slate-800 transition hover:-translate-y-0.5"
            onClick={onClose}
            type="button"
          >
            Close
          </button>
        </div>

        <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
          {entityType === "project" ? (
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="sm:col-span-2">
                <span className="mb-2 block text-sm font-semibold text-slate-900">Name</span>
                <input
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400"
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
                <span className="mb-2 block text-sm font-semibold text-slate-900">Color</span>
                <select
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400"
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
                <span className="mb-2 block text-sm font-semibold text-slate-900">Status</span>
                <select
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400"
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

          {entityType === "task" ? (
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="sm:col-span-2">
                <span className="mb-2 block text-sm font-semibold text-slate-900">Title</span>
                <input
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400"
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
                <span className="mb-2 block text-sm font-semibold text-slate-900">Project</span>
                <select
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400"
                  onChange={(event) => setTaskValues((current) => ({ ...current, projectId: event.target.value }))}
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
                <span className="mb-2 block text-sm font-semibold text-slate-900">Estimated minutes</span>
                <input
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400"
                  min="1"
                  onChange={(event) => {
                    setTaskValues((current) => ({ ...current, estimatedMinutes: event.target.value }));
                    clearError("estimatedMinutes");
                  }}
                  type="number"
                  value={taskValues.estimatedMinutes}
                />
                {errors.estimatedMinutes ? (
                  <p className="mt-2 text-sm text-rose-700">{errors.estimatedMinutes}</p>
                ) : null}
              </label>

              <label>
                <span className="mb-2 block text-sm font-semibold text-slate-900">Status</span>
                <select
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400"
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
                <span className="mb-2 block text-sm font-semibold text-slate-900">Due date</span>
                <input
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400"
                  onChange={(event) => setTaskValues((current) => ({ ...current, dueDate: event.target.value }))}
                  type="date"
                  value={taskValues.dueDate}
                />
              </label>

              <label className="sm:col-span-2">
                <span className="mb-2 block text-sm font-semibold text-slate-900">Notes</span>
                <textarea
                  className="min-h-28 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400"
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
                <span className="mb-2 block text-sm font-semibold text-slate-900">Name</span>
                <input
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400"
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
                <span className="mb-2 block text-sm font-semibold text-slate-900">Target per week</span>
                <input
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400"
                  min="1"
                  onChange={(event) => {
                    setHabitValues((current) => ({ ...current, targetPerWeek: event.target.value }));
                    clearError("targetPerWeek");
                  }}
                  type="number"
                  value={habitValues.targetPerWeek}
                />
                {errors.targetPerWeek ? (
                  <p className="mt-2 text-sm text-rose-700">{errors.targetPerWeek}</p>
                ) : null}
              </label>

              <label>
                <span className="mb-2 block text-sm font-semibold text-slate-900">Default duration minutes</span>
                <input
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400"
                  min="1"
                  onChange={(event) => {
                    setHabitValues((current) => ({ ...current, defaultDurationMinutes: event.target.value }));
                    clearError("defaultDurationMinutes");
                  }}
                  type="number"
                  value={habitValues.defaultDurationMinutes}
                />
                {errors.defaultDurationMinutes ? (
                  <p className="mt-2 text-sm text-rose-700">{errors.defaultDurationMinutes}</p>
                ) : null}
              </label>

              <div className="sm:col-span-2">
                <span className="mb-2 block text-sm font-semibold text-slate-900">Preferred days</span>
                <div className="flex flex-wrap gap-2">
                  {WEEKDAY_SHORT_NAMES.map((label, index) => {
                    const active = habitValues.preferredDays.includes(index as Weekday);

                    return (
                      <button
                        className={`rounded-full px-3 py-2 text-sm font-semibold transition ${
                          active ? "bg-slate-900 text-white" : "ghost-button text-slate-800"
                        }`}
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
                <span className="mb-2 block text-sm font-semibold text-slate-900">Title</span>
                <input
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400"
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
                <span className="mb-2 block text-sm font-semibold text-slate-900">Weekday</span>
                <select
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400"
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
                <span className="mb-2 block text-sm font-semibold text-slate-900">Location</span>
                <input
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400"
                  onChange={(event) => setCommitmentValues((current) => ({ ...current, location: event.target.value }))}
                  placeholder="Zoom or Home"
                  type="text"
                  value={commitmentValues.location}
                />
              </label>

              <label>
                <span className="mb-2 block text-sm font-semibold text-slate-900">Start time</span>
                <input
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400"
                  onChange={(event) => {
                    setCommitmentValues((current) => ({ ...current, startTime: event.target.value }));
                    clearError("timeRange");
                  }}
                  type="time"
                  value={commitmentValues.startTime}
                />
              </label>

              <label>
                <span className="mb-2 block text-sm font-semibold text-slate-900">End time</span>
                <input
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400"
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
                  className="rounded-full border border-rose-200 bg-white px-4 py-2 text-sm font-semibold text-rose-700 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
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
              <button
                className="ghost-button rounded-full px-4 py-2 text-sm font-semibold text-slate-800 transition hover:-translate-y-0.5"
                onClick={onClose}
                type="button"
              >
                Cancel
              </button>
              <button
                className="rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:-translate-y-0.5"
                type="submit"
              >
                {mode === "edit" ? "Save changes" : `Create ${entityLabel}`}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
