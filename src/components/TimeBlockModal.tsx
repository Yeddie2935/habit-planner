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
import type { TimeBlockFormValues } from "../lib/timeBlocks";
import type { TimeBlock } from "../types/planner";

interface TimeBlockModalProps {
  weekStart: Date;
  timeBlocks: TimeBlock[];
  open: boolean;
  mode: "create" | "edit";
  editingTimeBlock: TimeBlock | null;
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
        : createDefaultTimeBlockValues(weekStart)
    );
    setSubmitErrors({});
  }, [editingTimeBlock, mode, open, weekStart]);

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

    const candidate = buildTimeBlockFromValues(values, editingTimeBlock ?? undefined);
    return findOverlappingTimeBlocks(candidate, timeBlocks, editingTimeBlock?.id);
  }, [editingTimeBlock, timeBlocks, values, weekStart]);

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

    onSave(buildTimeBlockFromValues(values, editingTimeBlock ?? undefined));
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

          <button
            className="ghost-button rounded-full px-4 py-2 text-sm font-semibold text-slate-800 transition hover:-translate-y-0.5"
            onClick={onClose}
            type="button"
          >
            Close
          </button>
        </div>

        <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="sm:col-span-2">
              <span className="mb-2 block text-sm font-semibold text-slate-900">Title</span>
              <input
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400"
                onChange={(event) => updateValue("title", event.target.value)}
                placeholder="Weekly planning session"
                type="text"
                value={values.title}
              />
              {submitErrors.title ? <p className="mt-2 text-sm text-rose-700">{submitErrors.title}</p> : null}
            </label>

            <label>
              <span className="mb-2 block text-sm font-semibold text-slate-900">Kind</span>
              <select
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400"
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
              <span className="mb-2 block text-sm font-semibold text-slate-900">Date</span>
              <input
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400"
                max={weekEndInput}
                min={weekStartInput}
                onChange={(event) => updateValue("date", event.target.value)}
                type="date"
                value={values.date}
              />
              {submitErrors.date ? <p className="mt-2 text-sm text-rose-700">{submitErrors.date}</p> : null}
            </label>

            <label>
              <span className="mb-2 block text-sm font-semibold text-slate-900">Start time</span>
              <input
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400"
                onChange={(event) => updateValue("startTime", event.target.value)}
                type="time"
                value={values.startTime}
              />
            </label>

            <label>
              <span className="mb-2 block text-sm font-semibold text-slate-900">End time</span>
              <input
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400"
                onChange={(event) => updateValue("endTime", event.target.value)}
                type="time"
                value={values.endTime}
              />
            </label>

            <label className="sm:col-span-2">
              <span className="mb-2 block text-sm font-semibold text-slate-900">Notes</span>
              <textarea
                className="min-h-28 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400"
                onChange={(event) => updateValue("note", event.target.value)}
                placeholder="Optional context for why this block exists."
                value={values.note}
              />
            </label>
          </div>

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
                <button
                  className="rounded-full border border-rose-200 bg-white px-4 py-2 text-sm font-semibold text-rose-700 transition hover:-translate-y-0.5"
                  onClick={handleDelete}
                  type="button"
                >
                  Delete block
                </button>
              ) : (
                <p className="muted-copy text-sm">Saved blocks persist in localStorage for each week.</p>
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
                {mode === "edit" ? "Save changes" : "Create block"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
