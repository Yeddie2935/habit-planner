import { useEffect, useMemo, useState } from "react";

import { formatDateInput, formatTimeRange, getEndOfWeek } from "../lib/date";
import {
  buildTimeBlockFromValues,
  createDefaultTimeBlockValues,
  createTimeBlockValuesFromBlock,
  findOverlappingTimeBlocks,
  TIME_BLOCK_KIND_OPTIONS,
  validateTimeBlockValues
} from "../lib/timeBlocks";
import type { TimeBlockCreateMetadata, TimeBlockFormValues } from "../lib/timeBlocks";
import type { TimeBlock } from "../types/planner";

interface TimeBlockModalProps {
  weekStart: Date;
  timeBlocks: TimeBlock[];
  open: boolean;
  mode: "create" | "edit";
  editingTimeBlock: TimeBlock | null;
  initialValues: TimeBlockFormValues | null;
  createMetadata: TimeBlockCreateMetadata | null;
  onClose: () => void;
  onSave: (timeBlock: TimeBlock) => void;
  onDelete: (timeBlockId: string) => void;
}

export function TimeBlockModal({
  weekStart,
  timeBlocks,
  open,
  mode,
  editingTimeBlock,
  initialValues,
  createMetadata,
  onClose,
  onSave,
  onDelete
}: TimeBlockModalProps) {
  const [values, setValues] = useState<TimeBlockFormValues>(() => createDefaultTimeBlockValues(weekStart));
  const [submitErrors, setSubmitErrors] = useState<ReturnType<typeof validateTimeBlockValues>>({});

  useEffect(() => {
    if (!open) {
      return;
    }

    setValues(
      mode === "edit" && editingTimeBlock
        ? createTimeBlockValuesFromBlock(editingTimeBlock)
        : initialValues ?? createDefaultTimeBlockValues(weekStart)
    );
    setSubmitErrors({});
  }, [editingTimeBlock, initialValues, mode, open, weekStart]);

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

  const overlapMatches = useMemo(() => {
    const errors = validateTimeBlockValues(values, weekStart);

    if (errors.timeRange || errors.date) {
      return [];
    }

    const candidate = buildTimeBlockFromValues(
      values,
      editingTimeBlock ?? undefined,
      mode === "create" ? createMetadata : null
    );
    return findOverlappingTimeBlocks(candidate, timeBlocks, editingTimeBlock?.id);
  }, [createMetadata, editingTimeBlock, mode, timeBlocks, values, weekStart]);

  if (!open) {
    return null;
  }

  const weekEnd = getEndOfWeek(weekStart);
  const weekStartInput = formatDateInput(weekStart);
  const weekEndInput = formatDateInput(weekEnd);

  function updateValue<K extends keyof typeof values>(field: K, nextValue: (typeof values)[K]) {
    setValues((current) => ({ ...current, [field]: nextValue }));
    setSubmitErrors((current) => ({ ...current, [field === "title" || field === "date" ? field : "timeRange"]: undefined }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const errors = validateTimeBlockValues(values, weekStart);
    setSubmitErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    onSave(
      buildTimeBlockFromValues(values, editingTimeBlock ?? undefined, mode === "create" ? createMetadata : null)
    );
  }

  function handleDelete() {
    if (!editingTimeBlock) {
      return;
    }

    onDelete(editingTimeBlock.id);
  }

  const overlapCopy =
    overlapMatches.length > 0
      ? overlapMatches.length === 1
        ? `This overlaps with "${overlapMatches[0].title}" (${formatTimeRange(
            overlapMatches[0].startAt,
            overlapMatches[0].endAt
          )}). You can still save it.`
        : `This overlaps with ${overlapMatches.length} existing blocks. You can still save it.`
      : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(20,17,13,0.48)] px-4 py-8 backdrop-blur-sm">
      <div className="panel-surface w-full max-w-2xl rounded-[30px] p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="muted-copy text-[0.65rem] font-semibold uppercase tracking-[0.28em]">
              {mode === "edit" ? "Edit time block" : "Create time block"}
            </p>
            <h2 className="display-title mt-2 text-3xl">
              {mode === "edit" ? "Refine the block." : "Add something worth protecting."}
            </h2>
            <p className="muted-copy mt-2 text-sm leading-6">
              Save directly into this week. Overlaps will warn you, but they will not block the save.
            </p>
          </div>

          <button className="btn btn-ghost" onClick={onClose} type="button">
            Close
          </button>
        </div>

        <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="sm:col-span-2">
              <span className="field-label">Title</span>
              <input
                className="input"
                onChange={(event) => updateValue("title", event.target.value)}
                placeholder="Weekly planning session"
                type="text"
                value={values.title}
              />
              {submitErrors.title ? <p className="field-error">{submitErrors.title}</p> : null}
            </label>

            <label>
              <span className="field-label">Kind</span>
              <select
                className="input"
                onChange={(event) => updateValue("kind", event.target.value as TimeBlock["kind"])}
                value={values.kind}
              >
                {TIME_BLOCK_KIND_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span className="field-label">Date</span>
              <input
                className="input"
                max={weekEndInput}
                min={weekStartInput}
                onChange={(event) => updateValue("date", event.target.value)}
                type="date"
                value={values.date}
              />
              {submitErrors.date ? <p className="field-error">{submitErrors.date}</p> : null}
            </label>

            <label>
              <span className="field-label">Start time</span>
              <input
                className="input"
                onChange={(event) => updateValue("startTime", event.target.value)}
                type="time"
                value={values.startTime}
              />
            </label>

            <label>
              <span className="field-label">End time</span>
              <input
                className="input"
                onChange={(event) => updateValue("endTime", event.target.value)}
                type="time"
                value={values.endTime}
              />
            </label>

            <label className="sm:col-span-2">
              <span className="field-label">Notes</span>
              <textarea
                className="input min-h-28"
                onChange={(event) => updateValue("note", event.target.value)}
                placeholder="Optional context for why this block exists."
                value={values.note}
              />
            </label>
          </div>

          <label
            className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 transition ${
              values.completed ? "border-emerald-300 bg-emerald-50" : "border-[color:var(--line-strong)] bg-white/70"
            }`}
          >
            <input
              checked={values.completed}
              className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-400"
              onChange={(event) => setValues((current) => ({ ...current, completed: event.target.checked }))}
              type="checkbox"
            />
            <span className="text-sm font-semibold text-slate-900">Mark this block complete</span>
            {values.completed ? (
              <span className="pill ml-auto bg-emerald-100 text-emerald-800">Done</span>
            ) : null}
          </label>

          {submitErrors.timeRange ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              {submitErrors.timeRange}
            </div>
          ) : null}

          {overlapCopy ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              {overlapCopy}
            </div>
          ) : null}

          <div className="flex flex-col gap-3 border-t border-[color:var(--line)] pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              {mode === "edit" && editingTimeBlock ? (
                <button className="btn btn-danger" onClick={handleDelete} type="button">
                  Delete block
                </button>
              ) : (
                <p className="muted-copy text-sm">Saved blocks persist for each week.</p>
              )}
            </div>

            <div className="flex flex-wrap justify-end gap-3">
              <button className="btn btn-ghost" onClick={onClose} type="button">
                Cancel
              </button>
              <button className="btn btn-primary btn-lg" type="submit">
                {mode === "edit" ? "Save changes" : "Create block"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
